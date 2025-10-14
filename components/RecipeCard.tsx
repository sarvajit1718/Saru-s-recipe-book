
import React from 'react';
import { Recipe } from '../types';
import { Icon } from './Icon';

interface RecipeCardProps {
  recipe: Recipe;
  onSelect: (recipe: Recipe) => void;
}

const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, onSelect }) => {
  return (
    <div 
      className="bg-white rounded-lg shadow-md overflow-hidden transform hover:-translate-y-1 hover:shadow-xl transition-all duration-300 cursor-pointer group"
      onClick={() => onSelect(recipe)}
    >
      <div className="relative">
        <img src={recipe.imageUrl} alt={recipe.title} className="w-full h-48 object-cover" />
        <div className="absolute inset-0 bg-black bg-opacity-20 group-hover:bg-opacity-10 transition-colors duration-300"></div>
      </div>
      <div className="p-6">
        <h2 className="text-2xl font-serif font-bold text-gray-800 mb-2">{recipe.title}</h2>
        <p className="text-gray-600 font-sans mb-4">{recipe.description}</p>
        <div className="flex items-center text-sm text-gray-500 space-x-4">
          <div className="flex items-center">
            <Icon icon="clock" className="w-4 h-4 mr-1"/>
            <span>{recipe.cookTime}</span>
          </div>
          <div className="flex items-center">
             <Icon icon="users" className="w-4 h-4 mr-1"/>
            <span>{recipe.servings}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecipeCard;
