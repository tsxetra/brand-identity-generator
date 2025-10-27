
import React, { useEffect } from 'react';
import type { TypographyInfo } from '../types';

interface TypographyGuideProps {
  typography: TypographyInfo;
}

const TypographyGuide: React.FC<TypographyGuideProps> = ({ typography }) => {
  useEffect(() => {
    if (!typography.headerFont || !typography.bodyFont) return;

    const headerFontQuery = typography.headerFont.replace(/ /g, '+');
    const bodyFontQuery = typography.bodyFont.replace(/ /g, '+');
    const fontUrl = `https://fonts.googleapis.com/css2?family=${headerFontQuery}:wght@700&family=${bodyFontQuery}:wght@400;700&display=swap`;

    const linkId = 'dynamic-google-fonts';
    let link = document.getElementById(linkId) as HTMLLinkElement;

    if (!link) {
      link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
    
    link.href = fontUrl;

  }, [typography.headerFont, typography.bodyFont]);

  return (
    <div className="bg-gray-800/50 p-6 rounded-2xl shadow-lg border border-gray-700">
      <h3 className="text-2xl font-bold mb-6 text-gray-200">Typography</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h4 className="text-lg font-semibold mb-2 text-gray-400">Header Font</h4>
          <p className="text-2xl font-bold text-white mb-4" style={{ fontFamily: `'${typography.headerFont}', sans-serif` }}>{typography.headerFont}</p>
          <p className="text-4xl" style={{ fontFamily: `'${typography.headerFont}', sans-serif` }}>
            The Quick Brown Fox Jumps
          </p>
        </div>
        <div>
          <h4 className="text-lg font-semibold mb-2 text-gray-400">Body Font</h4>
          <p className="text-2xl font-bold text-white mb-4" style={{ fontFamily: `'${typography.bodyFont}', sans-serif` }}>{typography.bodyFont}</p>
          <p className="text-base" style={{ fontFamily: `'${typography.bodyFont}', sans-serif` }}>
            The quick brown fox jumps over the lazy dog. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TypographyGuide;
