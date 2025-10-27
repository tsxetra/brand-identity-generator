
import React from 'react';
import type { ColorInfo } from '../types';

interface ColorPaletteProps {
  colors: ColorInfo[];
}

const ColorPalette: React.FC<ColorPaletteProps> = ({ colors }) => {
  const handleCopy = (hex: string) => {
    navigator.clipboard.writeText(hex);
  };

  return (
    <div className="bg-gray-800/50 p-6 rounded-2xl shadow-lg border border-gray-700">
      <h3 className="text-2xl font-bold mb-6 text-gray-200">Color Palette</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {colors.map((color, index) => (
          <div key={index} className="flex items-start space-x-4">
            <div className="w-16 h-16 rounded-lg shadow-md border-2 border-gray-600 flex-shrink-0" style={{ backgroundColor: color.hex }}></div>
            <div className="flex-grow">
              <p className="font-bold text-lg text-white">{color.name}</p>
              <button
                onClick={() => handleCopy(color.hex)}
                className="text-sm text-gray-400 hover:text-purple-400 transition-colors"
                title="Copy to clipboard"
              >
                {color.hex}
              </button>
              <p className="text-sm text-gray-300 mt-1">{color.usage}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ColorPalette;
