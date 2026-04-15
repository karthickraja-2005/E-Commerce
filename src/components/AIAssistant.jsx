import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Cpu } from 'lucide-react';
import { Button } from './Button';

export default function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, text: "Hello! I'm your AI build assistant. Looking for parts or need compatibility checks?", sender: 'ai' }
  ]);
  const [input, setInput] = useState('');

  const sendMsg = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    setMessages([...messages, { id: Date.now(), text: input, sender: 'user' }]);
    setInput('');
    
    // Mock response
    setTimeout(() => {
      setMessages(prev => [...prev, { 
        id: Date.now(), 
        text: "I can help with that. Are you looking for high refresh rate gaming or a workstation build?", 
        sender: 'ai' 
      }]);
    }, 1000);
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 w-80 glass-panel rounded-2xl shadow-2xl overflow-hidden z-50 flex flex-col h-[400px]"  style={{ border: '1px solid rgba(245,166,35,0.2)' }}
          >
            {/* Header */}
            <div className="p-4 flex justify-between items-center relative overflow-hidden" style={{ background: 'rgba(245,166,35,0.08)', borderBottom: '1px solid rgba(245,166,35,0.15)' }}>
              <div className="absolute -right-4 -top-4 w-20 h-20 bg-primary/20 blur-xl rounded-full pointer-events-none"></div>
              <div className="flex items-center space-x-2">
                <Cpu className="w-5 h-5 text-primary" />
                <span className="font-semibold text-white">AI Builder</span>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${
                    msg.sender === 'user' 
                      ? 'bg-primary text-white neon-border' 
                      : 'bg-white/5 border border-white/10 text-gray-200'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Input */}
            <form onSubmit={sendMsg} className="p-3 border-t border-white/10 bg-[#0B0F1A]/50">
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about parts..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-2 text-sm text-white focus:outline-none focus:border-primary/50"
                />
                <Button size="icon" type="submit" variant="default" className="rounded-full w-9 h-9 shrink-0">
                  <Send className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex gap-2 mt-2 overflow-x-auto pb-1 no-scrollbar">
                <button type="button" onClick={()=>setInput("I need a GPU")} className="text-[10px] bg-white/5 border border-white/10 px-2 py-1 rounded-full whitespace-nowrap text-gray-400 hover:text-primary hover:border-primary/50">I need a GPU</button>
                <button type="button" onClick={()=>setInput("Check compatibility")} className="text-[10px] bg-white/5 border border-white/10 px-2 py-1 rounded-full whitespace-nowrap text-gray-400 hover:text-primary hover:border-primary/50">Check compatibility</button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 z-50 cursor-pointer select-none text-black font-bold" style={{ background: 'linear-gradient(135deg, #F5A623, #F97316)', boxShadow: '0 0 25px rgba(245,166,35,0.45)' }}
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
      </motion.button>
    </>
  );
}
