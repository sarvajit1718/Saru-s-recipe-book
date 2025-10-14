import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import RecipeCard from './components/RecipeCard';
import RecipeDetail from './components/RecipeDetail';
import { RECIPES } from './constants';
import { Recipe } from './types';
import CookingAssistant from './components/CookingAssistant';
import { searchAndGenerateRecipe } from './services/geminiService';
import { Icon } from './components/Icon';
import LoadingSpinner from './components/LoadingSpinner';

const App: React.FC = () => {
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [currentRecipes, setCurrentRecipes] = useState<Recipe[]>(RECIPES);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [searchError, setSearchError] = useState<string>('');
  const [activeSearchTerm, setActiveSearchTerm] = useState<string>('');
  const [searchInput, setSearchInput] = useState('');
  const [searchHistory, setSearchHistory] = useState<string[]>(() => {
    try {
      const storedHistory = localStorage.getItem('recipeSearchHistory');
      return storedHistory ? JSON.parse(storedHistory) : [];
    } catch (error) {
      console.error('Failed to parse search history from localStorage', error);
      return [];
    }
  });

  const handleSelectRecipe = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
    window.scrollTo(0, 0);
  };

  const handleBackToList = () => {
    setSelectedRecipe(null);
  };

  const handleSearch = async (term: string) => {
    const trimmedTerm = term.trim();
    if (!trimmedTerm) {
      setCurrentRecipes(RECIPES);
      setActiveSearchTerm('');
      setSearchError('');
      setSearchInput('');
      return;
    }

    setActiveSearchTerm(trimmedTerm);
    setIsSearching(true);
    setSearchError('');
    setSelectedRecipe(null);
    window.scrollTo(0, 0);

    const newHistory = [trimmedTerm, ...searchHistory.filter(item => item.toLowerCase() !== trimmedTerm.toLowerCase())].slice(0, 5);
    setSearchHistory(newHistory);
    localStorage.setItem('recipeSearchHistory', JSON.stringify(newHistory));

    try {
      const localResults = RECIPES.filter(recipe =>
        recipe.title.toLowerCase().includes(trimmedTerm.toLowerCase()) ||
        recipe.description.toLowerCase().includes(trimmedTerm.toLowerCase())
      );

      const generatedRecipe = await searchAndGenerateRecipe(trimmedTerm);

      const combinedResults = [...(generatedRecipe ? [generatedRecipe] : []), ...localResults];

      if (combinedResults.length === 0) {
        setSearchError(`Sorry, no recipes found for "${trimmedTerm}". Try another search!`);
        setCurrentRecipes([]);
      } else {
        setCurrentRecipes(combinedResults);
      }
    } catch (error) {
      console.error(error);
      setSearchError('An error occurred while searching. Please try again.');
      setCurrentRecipes([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(searchInput);
  };

  return (
    <div className="bg-gray-50 min-h-screen font-sans">
      <Header />
      <main>
        {selectedRecipe ? (
          <RecipeDetail recipe={selectedRecipe} onBack={handleBackToList} />
        ) : (
          <div className="container mx-auto p-4 sm:p-6 lg:p-8">
            <div className="text-center mb-8">
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-gray-800">Explore Our Recipes</h2>
              <p className="text-lg text-gray-600 mt-2 max-w-2xl mx-auto">
                Search for any dish to generate a new recipe with AI, or browse our collection.
              </p>
            </div>

            <div className="max-w-2xl mx-auto mb-10">
              <form onSubmit={handleSearchSubmit}>
                <div className="flex rounded-lg shadow-md border border-gray-200 overflow-hidden focus-within:ring-2 focus-within:ring-green-500">
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="e.g., 'vegan ramen' or 'chocolate lava cake'"
                    className="flex-grow block w-full px-5 py-3 text-base border-0 focus:ring-0"
                    aria-label="Search for a recipe"
                  />
                  <button type="submit" className="px-5 py-3 bg-green-700 text-white hover:bg-green-800 flex items-center justify-center transition-colors disabled:bg-gray-400" disabled={isSearching}>
                    {isSearching ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div> : <Icon icon="magnifying-glass" className="w-6 h-6" />}
                  </button>
                </div>
              </form>
              {searchHistory.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2 items-center justify-center">
                  <span className="text-sm text-gray-500 font-medium">Recent:</span>
                  {searchHistory.map(term => (
                    <button
                      key={term}
                      onClick={() => { setSearchInput(term); handleSearch(term); }}
                      className="bg-gray-200 text-gray-700 px-3 py-1 rounded-full text-sm hover:bg-gray-300 transition-colors"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {activeSearchTerm && !isSearching && (
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
                <h3 className="text-xl font-serif text-gray-800">Results for "{activeSearchTerm}"</h3>
                <button onClick={() => handleSearch('')} className="text-sm font-semibold text-green-700 hover:text-green-900 transition-colors">Clear Search</button>
              </div>
            )}

            {isSearching && (
              <div className="text-center py-10">
                <LoadingSpinner />
                <p className="mt-4 text-gray-600 font-serif text-lg">Creating a new recipe for "{activeSearchTerm}"...</p>
              </div>
            )}

            {searchError && !isSearching && (
              <div className="text-center py-10 col-span-full bg-red-50 p-6 rounded-lg">
                <p className="text-red-700 font-semibold">{searchError}</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {!isSearching && currentRecipes.map(recipe => (
                <RecipeCard key={recipe.id} recipe={recipe} onSelect={handleSelectRecipe} />
              ))}
            </div>
          </div>
        )}
      </main>
      <footer className="text-center py-8 mt-12 border-t border-gray-200">
        <p className="text-gray-500">&copy; {new Date().getFullYear()} Gemini Cookbook. All rights reserved.</p>
      </footer>
      <CookingAssistant />
    </div>
  );
};

export default App;