import React, { useState, useRef, useEffect } from 'react';
import { generateTextStream } from '../services/geminiService';

interface AIAssistantProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
}

type AssistantMode = 'writing' | 'hr';

const TabButton: React.FC<{ label: string; isActive: boolean; onClick: () => void; }> = ({ label, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 text-sm font-medium border-b-2 focus:outline-none transition-colors duration-200 ${
      isActive
        ? 'border-white text-white'
        : 'border-transparent text-sky-200 hover:text-white'
    }`}
    aria-selected={isActive}
    role="tab"
  >
    {label}
  </button>
);

const AIAssistant: React.FC<AIAssistantProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<AssistantMode>('writing');
  const [messages, setMessages] = useState<{ [key in AssistantMode]: ChatMessage[] }>({
    writing: [
      { sender: 'ai', text: "Hello! I'm your writing assistant. How can I help you today? Try asking me to 'summarize my urgent tasks'." }
    ],
    hr: [
      { sender: 'ai', text: "Hello! I am the HR virtual assistant. Ask me anything about the company policies." }
    ]
  });
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if(isOpen) {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, activeTab]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() === '' || isLoading) return;

    const userMessage: ChatMessage = { sender: 'user', text: input };
    setMessages(prev => ({ ...prev, [activeTab]: [...prev[activeTab], userMessage] }));
    const currentInput = input;
    setInput('');
    setIsLoading(true);

    const aiMessage: ChatMessage = { sender: 'ai', text: '' };
    setMessages(prev => ({ ...prev, [activeTab]: [...prev[activeTab], aiMessage] }));

    try {
        const stream = generateTextStream(currentInput, activeTab);
        for await (const chunk of stream) {
            setMessages(prev => {
                const currentTabMessages = prev[activeTab];
                const lastMsg = currentTabMessages[currentTabMessages.length - 1];
                if (lastMsg?.sender === 'ai') {
                    lastMsg.text += chunk;
                }
                return { ...prev, [activeTab]: [...currentTabMessages] };
            });
        }
    } catch (error) {
      console.error("AI Assistant Error:", error);
       setMessages(prev => {
            const currentTabMessages = prev[activeTab];
            const lastMsg = currentTabMessages[currentTabMessages.length - 1];
            if (lastMsg?.sender === 'ai') {
                lastMsg.text = "Sorry, I encountered an error. Please try again.";
            }
            return { ...prev, [activeTab]: [...currentTabMessages] };
        });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-end z-50" onClick={onClose}>
      <div 
        onClick={e => e.stopPropagation()} 
        className="w-full max-w-md h-full bg-white shadow-2xl flex flex-col transform transition-transform ease-in-out duration-300"
      >
        <header className="flex-shrink-0 bg-sky-500 text-white">
            <div className="flex items-center justify-between p-4">
                <h2 className="text-lg font-semibold">AI Assistant</h2>
                <button onClick={onClose} className="p-1 rounded-full hover:bg-sky-600">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
            <nav className="flex px-2" role="tablist" aria-label="AI Assistant Modes">
                <TabButton label="Writing Assistant" isActive={activeTab === 'writing'} onClick={() => setActiveTab('writing')} />
                <TabButton label="Ask HR Manager" isActive={activeTab === 'hr'} onClick={() => setActiveTab('hr')} />
            </nav>
        </header>

        <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-white">
          {messages[activeTab].map((msg, index) => (
            <div key={index} className={`flex items-start gap-3 ${msg.sender === 'user' ? 'justify-end' : ''}`} role="log">
              {msg.sender === 'ai' && <div className="w-8 h-8 rounded-full bg-sky-500 flex items-center justify-center text-white font-bold flex-shrink-0" aria-label="AI Avatar">AI</div>}
              <div className={`max-w-xs md:max-w-sm p-3 rounded-lg ${msg.sender === 'user' ? 'bg-sky-100 text-sky-900' : 'bg-gray-100 text-gray-800'}`}>
                <p className="whitespace-pre-wrap break-words">{msg.text}</p>
              </div>
            </div>
          ))}
          {isLoading && <div className="flex justify-start"><div className="p-3 bg-gray-100 text-gray-400 rounded-lg">Thinking...</div></div>}
           <div ref={chatEndRef} />
        </div>
        
        <div className="p-4 bg-gray-50 border-t flex-shrink-0">
          <form onSubmit={handleSendMessage} className="flex space-x-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me anything..."
              className="w-full px-4 py-2 border rounded-full focus:outline-none focus:ring-2 focus:ring-sky-500"
              disabled={isLoading}
              aria-label="Chat input"
            />
            <button type="submit" className="bg-sky-500 text-white p-3 rounded-full hover:bg-sky-600 disabled:bg-sky-300" disabled={isLoading} aria-label="Send message">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                </svg>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;