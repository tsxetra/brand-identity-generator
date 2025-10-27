
import React from 'react';

interface LogoDisplayProps {
  primaryLogo: string;
  secondaryLogos: string[];
}

const LogoDisplay: React.FC<LogoDisplayProps> = ({ primaryLogo, secondaryLogos }) => {
  return (
    <div className="bg-gray-800/50 p-6 rounded-2xl shadow-lg border border-gray-700">
      <h3 className="text-2xl font-bold mb-6 text-gray-200">Logos & Marks</h3>
      
      <div className="mb-8">
        <h4 className="text-lg font-semibold mb-4 text-gray-400">Primary Logo</h4>
        <div className="flex justify-center items-center bg-gray-700/50 p-6 rounded-lg min-h-[200px]">
          {primaryLogo ? (
            <img src={primaryLogo} alt="Primary Logo" className="max-w-full max-h-48 object-contain" />
          ) : (
            <div className="w-48 h-48 bg-gray-600 rounded-md animate-pulse"></div>
          )}
        </div>
      </div>

      <div>
        <h4 className="text-lg font-semibold mb-4 text-gray-400">Secondary Marks</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {secondaryLogos.length > 0 ? (
            secondaryLogos.map((logo, index) => (
              <div key={index} className="flex justify-center items-center bg-gray-700/50 p-4 rounded-lg min-h-[120px]">
                <img src={logo} alt={`Secondary Mark ${index + 1}`} className="max-w-full max-h-24 object-contain" />
              </div>
            ))
          ) : (
            [...Array(2)].map((_, index) => (
              <div key={index} className="w-full h-32 bg-gray-600 rounded-md animate-pulse"></div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default LogoDisplay;
