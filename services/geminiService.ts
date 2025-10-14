import { GoogleGenAI, Type } from "@google/genai";
import { Recipe } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export type RecipeLevel = 'bachelor' | 'family' | 'occasion';

export const generateRecipeVariation = async (recipe: Recipe, prompt: string, level: RecipeLevel): Promise<string> => {
  const model = 'gemini-2.5-flash';

  const recipeDetails = `
    Original Recipe Title: ${recipe.title}

    Ingredients:
    ${recipe.ingredients.map(i => `- ${i.amount} ${i.name}`).join('\n')}

    Instructions:
    ${recipe.instructions.map((step, index) => `${index + 1}. ${step}`).join('\n')}
  `;

  let levelInstruction = '';
  switch (level) {
    case 'bachelor':
      levelInstruction = "Adapt this for a 'bachelor' style. The recipe should be simplified, use fewer ingredients, and prioritize common, budget-friendly items. The goal is a tasty meal with minimal effort and shopping.";
      break;
    case 'family':
      levelInstruction = "Adapt this for a 'family' style. The recipe should be suitable for a larger group, use ingredients commonly found in a family kitchen, and focus on being a crowd-pleasing, wholesome meal.";
      break;
    case 'occasion':
      levelInstruction = "Adapt this for a special 'occasion'. Elevate the recipe with higher-quality, gourmet, or more unique ingredients. The result should be exceptionally flavorful and impressive, suitable for a celebration, even if it requires more effort or cost.";
      break;
  }

  const fullPrompt = `
    You are a creative chef. Here is a recipe:
    ${recipeDetails}

    Your task is to modify this recipe based on two things: a user request and a cooking style.

    1. User Request: "${prompt}"
    2. Cooking Style: ${levelInstruction}

    Please generate a new version of the recipe that incorporates both the user's request and the chosen cooking style.

    Provide the response as a markdown-formatted text. Include the new title, a short description, the list of ingredients, and the new instructions.
    Use headings for each section (e.g., ### New Ingredients).
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: fullPrompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error generating recipe variation:", error);
    return "Sorry, I couldn't generate a variation for this recipe. Please try again.";
  }
};

const recipeSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "The title of the recipe." },
    description: { type: Type.STRING, description: "A short, enticing description of the dish." },
    prepTime: { type: Type.STRING, description: "e.g., '15 mins'" },
    cookTime: { type: Type.STRING, description: "e.g., '30 mins'" },
    servings: { type: Type.STRING, description: "e.g., '4 servings'" },
    ingredients: {
      type: Type.ARRAY,
      description: "A list of ingredients.",
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Name of the ingredient." },
          amount: { type: Type.STRING, description: "Quantity, e.g., '2 cups'" },
        },
        required: ['name', 'amount'],
      },
    },
    instructions: {
      type: Type.ARRAY,
      description: "Step-by-step instructions.",
      items: { type: Type.STRING },
    },
  },
  required: ['title', 'description', 'prepTime', 'cookTime', 'servings', 'ingredients', 'instructions'],
};

export const searchAndGenerateRecipe = async (dishName: string): Promise<Recipe | null> => {
  try {
    // Step 1: Generate the recipe text content
    const recipeResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate a complete recipe for ${dishName}.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: recipeSchema,
      },
    });

    const recipeJson = JSON.parse(recipeResponse.text);

    if (!recipeJson || !recipeJson.title) {
        console.error("Failed to parse recipe data from Gemini.");
        return null;
    }
    
    // Step 2: Generate an image for the recipe
    const imageResponse = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: `A delicious, professional, high-resolution photograph of ${recipeJson.title}, presented beautifully on a plate.`,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '4:3',
        },
    });

    const base64ImageBytes = imageResponse.generatedImages[0]?.image.imageBytes;
    if (!base64ImageBytes) {
        console.error("Failed to generate image from Gemini.");
        return null; 
    }
    const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;

    // Step 3: Combine into a single Recipe object
    const newRecipe: Recipe = {
      id: Date.now(), // Use timestamp as a unique ID for generated recipes
      title: recipeJson.title,
      description: recipeJson.description,
      imageUrl: imageUrl,
      ingredients: recipeJson.ingredients,
      instructions: recipeJson.instructions,
      prepTime: recipeJson.prepTime,
      cookTime: recipeJson.cookTime,
      servings: recipeJson.servings,
    };

    return newRecipe;

  } catch (error) {
    console.error("Error generating new recipe:", error);
    return null;
  }
};