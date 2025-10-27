
import React, { useState, useCallback } from 'react';
import type { BrandIdentity, ChatMessage } from './types';
import { generateBrandIdentity, generateImage, initChat, sendMessage } from './services/geminiService';
import LogoDisplay from './components/LogoDisplay';
import ColorPalette from './components/ColorPalette';
import TypographyGuide from './components/TypographyGuide';
import ChatBot from './components/ChatBot';
import { SparklesIcon } from './components/icons';

const App: React.FC = () => {
  const [mission, setMission] = useState<string>('');
  const [brandIdentity, setBrandIdentity] = useState<BrandIdentity | null>(null);
  const [logos, setLogos] = useState<{ primary: string; secondary: string[] }>({ primary: '', secondary: [] });
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const [chatController, setChatController] = useState<{ sendMessage: (msg: string) => Promise<string> } | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!mission.trim()) {
      setError('Please enter your company mission.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setBrandIdentity(null);
    setLogos({ primary: '', secondary: [] });

    try {
      setLoadingMessage('Crafting your brand strategy...');
      const identity = await generateBrandIdentity(mission);
      setBrandIdentity(identity);

      setLoadingMessage('Designing your primary logo...');
      const primaryLogoPromise = generateImage(identity.logoPrompts.primary);

      setLoadingMessage('Creating secondary brand marks...');
      const secondaryLogoPromises = identity.logoPrompts.secondary.map(prompt => generateImage(prompt));

      const [primaryLogoUrl, ...secondaryLogoUrls] = await Promise.all([primaryLogoPromise, ...secondaryLogoPromises]);
      setLogos({ primary: primaryLogoUrl, secondary: secondaryLogoUrls });

      const chat = initChat(mission, identity);
      setChatController({ sendMessage: (msg) => sendMessage(chat, msg) });

    } catch (err) {
      console.error(err);
      setError('An error occurred while generating the brand identity. Please try again.');
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  }, [mission]);
  
  const exampleMissions = [
    "A subscription box for eco-friendly dog toys and organic treats, targeting environmentally conscious pet owners.",
    "A mobile app that uses AI to create personalized workout plans and meal prep guides for busy professionals.",
    "A boutique coffee roaster specializing in single-origin, ethically sourced beans, with a focus on storytelling and community.",
  ];

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-10">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
            Brand Identity Generator
          </h1>
          <p className="mt-4 text-lg text-gray-400">
            Instantly craft a complete brand bible from your company's mission.
          </p>
        </header>

        <main>
          <div className="bg-gray-800/50 backdrop-blur-sm p-6 sm:p-8 rounded-2xl shadow-2xl border border-gray-700">
            <label htmlFor="mission" className="block text-lg font-semibold mb-3 text-gray-200">
              Describe your company's mission, vision, or core idea:
            </label>
            <textarea
              id="mission"
              value={mission}
              onChange={(e) => setMission(e.target.value)}
              placeholder="e.g., 'An online bookstore for rare and classic literature, delivered with a personalized touch.'"
              className="w-full h-32 p-4 bg-gray-900 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-300 resize-none"
              disabled={isLoading}
            />
            <div className="mt-4 text-sm text-gray-500">
                Need inspiration? Try one of these:
                <div className="flex flex-wrap gap-2 mt-2">
                    {exampleMissions.map((ex, i) => (
                        <button key={i} onClick={() => setMission(ex)} disabled={isLoading} className="text-xs bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded-full transition-colors">
                           {ex.slice(0, 40)}...
                        </button>
                    ))}
                </div>
            </div>
            <button
              onClick={handleGenerate}
              disabled={isLoading}
              className="mt-6 w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-3 px-4 rounded-lg text-lg transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
            >
              {isLoading ? 'Generating...' : 'Generate Brand Bible'}
              <SparklesIcon />
            </button>
          </div>

          {error && (
            <div className="mt-6 bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg text-center">
              {error}
            </div>
          )}

          {isLoading && (
            <div className="mt-8 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
              <p className="mt-4 text-lg text-gray-400">{loadingMessage}</p>
            </div>
          )}

          {brandIdentity && !isLoading && (
            <div className="mt-12 space-y-8">
              <h2 className="text-3xl font-bold text-center mb-8">Your Brand Bible</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <LogoDisplay primaryLogo={logos.primary} secondaryLogos={logos.secondary} />
                <ColorPalette colors={brandIdentity.colorPalette} />
              </div>
              <TypographyGuide typography={brandIdentity.typography} />
            </div>
          )}
        </main>
      </div>
      {chatController && <ChatBot chatService={chatController} />}
    </div>
  );
};

export default App;
