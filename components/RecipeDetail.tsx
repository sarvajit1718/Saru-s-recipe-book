import React, { useState } from 'react';
import { Recipe } from '../types';
import { Icon } from './Icon';
import { generateRecipeVariation, RecipeLevel } from '../services/geminiService';
import LoadingSpinner from './LoadingSpinner';

interface RecipeDetailProps {
  recipe: Recipe;
  onBack: () => void;
}

const RecipeDetail: React.FC<RecipeDetailProps> = ({ recipe, onBack }) => {
  const [prompt, setPrompt] = useState<string>('');
  const [variation, setVariation] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [selectedLevel, setSelectedLevel] = useState<RecipeLevel>('family');

  const popularPrompts = ["Make it vegan", "Make it gluten-free", "Double the recipe", "Make it spicy"];
  const levels: { id: RecipeLevel; name: string; description: string }[] = [
    { id: 'bachelor', name: 'Bachelor', description: 'Quick, easy, and uses few ingredients.' },
    { id: 'family', name: 'Family', description: 'Crowd-pleasing and uses common household items.' },
    { id: 'occasion', name: 'Occasion', description: 'Higher-end ingredients for a special meal.' },
  ];

  const handleGenerateClick = async (customPrompt?: string) => {
    const finalPrompt = customPrompt || prompt;
    if (!finalPrompt) {
      setError('Please enter a variation request.');
      return;
    }
    setIsLoading(true);
    setError('');
    setVariation('');
    
    try {
      const result = await generateRecipeVariation(recipe, finalPrompt, selectedLevel);
      setVariation(result);
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  // A simple markdown to HTML converter
  const renderMarkdown = (text: string) => {
    return text
      .split('\n')
      .map((line, index) => {
        if (line.startsWith('### ')) {
          return <h3 key={index} className="text-xl font-serif font-bold mt-4 mb-2 text-gray-700">{line.substring(4)}</h3>;
        }
        if (line.startsWith('## ')) {
          return <h2 key={index} className="text-2xl font-serif font-bold mt-6 mb-3 text-gray-800">{line.substring(3)}</h2>;
        }
        if (line.startsWith('- ')) {
          return <li key={index} className="ml-5 list-disc">{line.substring(2)}</li>;
        }
        if (line.match(/^\d+\.\s/)) {
            return <li key={index} className="ml-5 list-decimal">{line.replace(/^\d+\.\s/, '')}</li>
        }
        return line ? <p key={index} className="mb-2">{line}</p> : <br key={index} />;
      });
  };

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <button onClick={onBack} className="flex items-center text-green-700 hover:text-green-900 font-semibold mb-6 transition-colors">
        <Icon icon="arrow-left" className="w-5 h-5 mr-2" />
        Back to Recipes
      </button>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-5">
          <div className="md:col-span-2">
            <img src={recipe.imageUrl} alt={recipe.title} className="w-full h-64 md:h-full object-cover"/>
          </div>
          <div className="md:col-span-3 p-6 sm:p-8">
            <h1 className="text-4xl lg:text-5xl font-serif font-extrabold text-gray-800 mb-4">{recipe.title}</h1>
            <p className="text-gray-600 mb-6 font-sans">{recipe.description}</p>
            <div className="flex flex-wrap gap-x-6 gap-y-4 text-gray-700 mb-6">
              <div className="flex items-center space-x-2">
                <Icon icon="clock" className="w-6 h-6 text-green-600"/>
                <div>
                  <span className="font-bold block">Prep Time</span>
                  <span>{recipe.prepTime}</span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Icon icon="chef-hat" className="w-6 h-6 text-green-600"/>
                <div>
                  <span className="font-bold block">Cook Time</span>
                  <span>{recipe.cookTime}</span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Icon icon="users" className="w-6 h-6 text-green-600"/>
                <div>
                  <span className="font-bold block">Servings</span>
                  <span>{recipe.servings}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8 border-t border-gray-200">
          <div className="lg:col-span-1">
            <h2 className="text-2xl font-serif font-bold text-gray-800 mb-4">Ingredients</h2>
            <ul className="space-y-2 font-sans">
              {recipe.ingredients.map((ing, i) => (
                <li key={i} className="flex items-start">
                  <span className="text-green-600 font-bold mr-2">&#8226;</span>
                  <span><strong>{ing.amount}</strong> {ing.name}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-serif font-bold text-gray-800 mb-4">Instructions</h2>
            <ol className="space-y-4 font-sans list-decimal list-inside">
              {recipe.instructions.map((step, i) => (
                <li key={i} className="text-gray-700 leading-relaxed">{step}</li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      <div className="mt-12 bg-green-50/50 rounded-xl p-6 sm:p-8 border border-green-200">
        <div className="flex items-center mb-4">
          <Icon icon="sparkles" className="w-8 h-8 text-green-700 mr-3"/>
          <h2 className="text-3xl font-serif font-bold text-green-900">Generate a Variation</h2>
        </div>
        <p className="text-green-800 mb-6">Want to try something new? First, pick a cooking style, then ask Gemini to create a variation!</p>
        
        <div className="mb-6">
            <label className="block text-lg font-serif font-semibold text-gray-700 mb-3">1. Select Cooking Style</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {levels.map(level => (
                    <button 
                        key={level.id}
                        onClick={() => setSelectedLevel(level.id)}
                        className={`p-4 rounded-lg border-2 text-left transition-all duration-200 ${selectedLevel === level.id ? 'bg-green-700 border-green-700 text-white shadow-lg' : 'bg-white border-gray-300 hover:border-green-500 hover:shadow-md'}`}
                    >
                        <span className="font-bold block font-sans">{level.name}</span>
                        <span className="text-sm block mt-1">{level.description}</span>
                    </button>
                ))}
            </div>
        </div>
        
        <div>
            <label className="block text-lg font-serif font-semibold text-gray-700 mb-3">2. Request Your Variation</label>
            <div className="mb-4">
              <div className="flex flex-wrap gap-2">
                {popularPrompts.map(p => (
                  <button key={p} onClick={() => {setPrompt(p); handleGenerateClick(p);}} className="bg-white border border-green-300 text-green-800 px-3 py-1 rounded-full text-sm hover:bg-green-100 transition-colors">
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input 
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., 'make it for one person' or 'add a nutty flavor'"
                className="flex-grow px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500"
                disabled={isLoading}
              />
              <button 
                onClick={() => handleGenerateClick()}
                disabled={isLoading}
                className="bg-green-700 text-white font-bold py-2 px-6 rounded-md hover:bg-green-800 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex justify-center items-center"
              >
                {isLoading ? <LoadingSpinner /> : 'Generate'}
              </button>
            </div>
        </div>
        
        {error && <p className="text-red-500 mt-2">{error}</p>}
        {variation && (
          <div className="mt-6 p-6 bg-white rounded-lg border border-gray-200">
             <div className="prose max-w-none">
              {renderMarkdown(variation)}
            </div>
          </div>
        )}
      </div>

    </div>
  );
};

export default RecipeDetail;