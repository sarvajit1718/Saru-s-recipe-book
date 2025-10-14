import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import { Icon } from './Icon';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

interface Message {
  sender: 'user' | 'assistant';
  text: string;
}

const TypingIndicator = () => (
  <div className="flex items-center space-x-1 p-3">
    <span className="block w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
    <span className="block w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
    <span className="block w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
  </div>
);

const ChatMessageContent: React.FC<{ text: string }> = ({ text }) => {
  return (
    <div>
      {text.split('\n').map((line, index) => {
        if (line.trim() === '') return <br key={index} />;

        const bolded = line.split(/(\*\*.*?\*\*)/g).map((part, i) => {
             if (part.startsWith('**') && part.endsWith('**')) {
                return <strong key={i}>{part.slice(2, -2)}</strong>;
            }
            return part;
        });

        if (line.startsWith('- ') || line.startsWith('* ')) {
          return <div key={index} className="flex"><span className="mr-2">&bull;</span><span>{line.substring(2)}</span></div>;
        }
        if (line.match(/^\d+\.\s/)) {
            return <div key={index} className="flex"><span className="mr-1">{line.match(/^\d+/)?.[0]}.</span><span>{line.replace(/^\d+\.\s/, '')}</span></div>
        }

        return <p key={index}>{bolded}</p>;
      })}
    </div>
  );
};

const CookingAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      chatRef.current = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: 'You are a friendly and helpful cooking assistant named Gemini. Answer cooking-related questions clearly and concisely. You can provide recipes, cooking tips, ingredient substitutions, and more. Keep your answers helpful and encouraging and format them with markdown.',
        },
      });
      setMessages([{ sender: 'assistant', text: "Hi! I'm Gemini, your cooking assistant. How can I help you today?" }]);
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      chatRef.current = null;
      setMessages([]);
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async () => {
    const trimmedInput = inputValue.trim();
    if (!trimmedInput || !chatRef.current || isLoading) return;

    const userMessage: Message = { sender: 'user', text: trimmedInput };
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await chatRef.current.sendMessage({ message: userMessage.text });
      const assistantMessage: Message = { sender: 'assistant', text: response.text };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessage: Message = { sender: 'assistant', text: "Sorry, I'm having trouble connecting right now. Please try again later." };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      handleSendMessage();
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 bg-green-700 text-white rounded-full p-4 shadow-lg hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50 transition-transform transform hover:scale-110 z-20"
        aria-label="Toggle cooking assistant"
      >
        <Icon icon={isOpen ? 'x-mark' : 'chat-bubble-left-right'} className="w-8 h-8"/>
      </button>

      <div className={`fixed bottom-24 right-6 w-[calc(100vw-3rem)] max-w-sm h-[70vh] max-h-[600px] bg-white rounded-2xl shadow-2xl flex flex-col transition-all duration-300 ease-in-out z-20 ${isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
        <header className="p-4 border-b bg-gray-50 rounded-t-2xl">
          <h2 className="text-xl font-serif font-bold text-gray-800 text-center">Cooking Assistant</h2>
        </header>

        <div className="flex-grow p-4 overflow-y-auto bg-gray-100/50">
          <div className="flex flex-col space-y-4">
            {messages.map((msg, index) => (
              <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs md:max-w-md lg:max-w-xs rounded-2xl p-3 text-sm ${msg.sender === 'user' ? 'bg-green-600 text-white rounded-br-none' : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none'}`}>
                  <ChatMessageContent text={msg.text} />
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                  <div className="bg-white text-gray-800 border border-gray-200 rounded-2xl rounded-bl-none">
                     <TypingIndicator />
                  </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>
        
        <footer className="p-3 border-t bg-white rounded-b-2xl">
          <div className="flex items-center bg-gray-100 rounded-full px-2">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about recipes..."
              className="flex-grow bg-transparent px-3 py-2 text-sm text-gray-800 border-0 focus:ring-0"
              disabled={isLoading}
            />
            <button onClick={handleSendMessage} disabled={isLoading || !inputValue.trim()} className="p-2 text-green-700 rounded-full hover:bg-green-100 disabled:text-gray-400 disabled:hover:bg-transparent transition-colors">
              <Icon icon="paper-airplane" className="w-5 h-5" />
            </button>
          </div>
        </footer>
      </div>
    </>
  );
};

export default CookingAssistant;
