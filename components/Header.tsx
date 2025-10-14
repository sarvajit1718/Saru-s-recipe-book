
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-10">
      <div className="container mx-auto px-4 py-4 flex items-center justify-center">
        <h1 className="text-4xl font-serif font-bold text-gray-800">
          Gemini Cookbook
        </h1>
      </div>
    </header>
  );
};

export default Header;
