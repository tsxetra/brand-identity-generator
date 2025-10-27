
import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage } from '../types';
import { ChatIcon, CloseIcon, SendIcon } from './icons';

interface ChatBotProps {
  chatService: {
    sendMessage: (msg: string) => Promise<string>;
  };
}

const ChatBot: React.FC<ChatBotProps> = ({ chatService }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { sender: 'bot', text: "Hello! Ask me anything about your new brand identity." }
  ]);
  const [userInput, setUserInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages, isTyping]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim()) return;

    const newUserMessage: ChatMessage = { sender: 'user', text: userInput };
    setMessages(prev => [...prev, newUserMessage]);
    setUserInput('');
    setIsTyping(true);

    try {
      const botResponse = await chatService.sendMessage(userInput);
      const newBotMessage: ChatMessage = { sender: 'bot', text: botResponse };
      setMessages(prev => [...prev, newBotMessage]);
    } catch (error) {
      console.error("Chat error:", error);
      const errorMessage: ChatMessage = { sender: 'bot', text: "Sorry, I'm having trouble connecting right now." };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      <div className={`fixed bottom-6 right-6 transition-all duration-300 ${isOpen ? 'opacity-0 scale-90' : 'opacity-100 scale-100'}`}>
        <button
          onClick={() => setIsOpen(true)}
          className="bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full p-4 shadow-lg hover:scale-110 transform transition-transform"
          aria-label="Open chat"
        >
          <ChatIcon />
        </button>
      </div>

      <div
        className={`fixed bottom-6 right-6 w-[calc(100vw-3rem)] sm:w-96 h-[70vh] max-h-[600px] flex flex-col bg-gray-800 rounded-2xl shadow-2xl border border-gray-700 transition-all duration-300 origin-bottom-right ${isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-90 pointer-events-none'}`}
      >
        <header className="flex items-center justify-between p-4 bg-gray-900/50 rounded-t-2xl border-b border-gray-700">
          <h3 className="font-bold text-lg">Brand Assistant</h3>
          <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white" aria-label="Close chat">
            <CloseIcon />
          </button>
        </header>

        <div className="flex-1 p-4 overflow-y-auto space-y-4">
          {messages.map((msg, index) => (
            <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-xs md:max-w-sm rounded-lg px-4 py-2 ${
                  msg.sender === 'user'
                    ? 'bg-purple-600 text-white rounded-br-none'
                    : 'bg-gray-700 text-gray-200 rounded-bl-none'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {isTyping && (
             <div className="flex justify-start">
                 <div className="bg-gray-700 text-gray-200 rounded-lg px-4 py-2 rounded-bl-none">
                    <div className="flex items-center space-x-1">
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-75"></span>
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-150"></span>
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-300"></span>
                    </div>
                 </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSendMessage} className="p-4 bg-gray-900/50 rounded-b-2xl border-t border-gray-700">
          <div className="flex items-center bg-gray-700 rounded-lg">
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Ask a question..."
              className="flex-1 bg-transparent p-3 text-white placeholder-gray-400 focus:outline-none"
            />
            <button type="submit" className="p-3 text-gray-400 hover:text-purple-400 disabled:opacity-50" disabled={!userInput.trim() || isTyping}>
              <SendIcon />
            </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default ChatBot;
