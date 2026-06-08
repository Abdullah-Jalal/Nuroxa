"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquareText, Sparkles, X, Send } from "lucide-react";

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ sender: "user" | "bot"; text: string }[]>([
    {
      sender: "bot",
      text: "Welcome, esteemed guest. I am the Nuroxa Bespoke Concierge. How may I assist you with our luxury watch collection, Atelier customization, or website navigation today?"
    }
  ]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setMessages((prev) => [...prev, { sender: "user", text: userMessage }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMessages((prev) => [...prev, { sender: "bot", text: data.response }]);
      } else {
        setMessages((prev) => [
          ...prev,
          { sender: "bot", text: "I apologize, my systems are currently out of sync. Please try again shortly." }
        ]);
      }
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "A communication interruption occurred. Please ensure the Nuroxa RAG service is active." }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[60] flex flex-col items-end font-sans selection:bg-amber-500/30">
      
      {/* Glow effect on the chatbot drawer */}
      <style jsx global>{`
        .chatbot-glow {
          box-shadow: 0 0 25px rgba(212, 175, 55, 0.08), 0 0 2px rgba(212, 175, 55, 0.2);
        }
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="w-80 sm:w-96 h-[460px] rounded-3xl border border-zinc-200/10 dark:border-zinc-800/80 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-xl flex flex-col overflow-hidden mb-4 shadow-2xl chatbot-glow text-zinc-900 dark:text-cream"
          >
            {/* Header */}
            <div className="p-4 bg-zinc-50 dark:bg-zinc-900/40 border-b border-zinc-100 dark:border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-500 border border-amber-500/20 shadow-inner">
                  <Sparkles size={15} />
                </div>
                <div>
                  <span className="text-[9px] text-zinc-400 dark:text-zinc-500 uppercase tracking-widest font-black block">Atelier Assistant</span>
                  <h3 className="text-xs font-black tracking-wider text-zinc-800 dark:text-white uppercase">Nuroxa Concierge</h3>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-zinc-200/50 dark:hover:bg-white/5 text-zinc-400 hover:text-zinc-800 dark:hover:text-white transition cursor-pointer border-none"
              >
                <X size={16} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3.5 hide-scrollbar text-xs">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl leading-relaxed shadow-sm transition-all duration-300 ${
                      msg.sender === "user"
                        ? "bg-amber-500 text-zinc-950 font-semibold rounded-tr-none"
                        : "bg-zinc-100 dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-300 border border-zinc-200/30 dark:border-white/5 rounded-tl-none font-mono"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-zinc-100 dark:bg-zinc-900/60 text-zinc-400 dark:text-zinc-500 border border-zinc-200/30 dark:border-white/5 px-4 py-2.5 rounded-2xl rounded-tl-none flex items-center gap-1.5 font-mono shadow-sm">
                    <span className="w-1.5 h-1.5 bg-zinc-400 dark:bg-zinc-600 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                    <span className="w-1.5 h-1.5 bg-zinc-400 dark:bg-zinc-600 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                    <span className="w-1.5 h-1.5 bg-zinc-400 dark:bg-zinc-600 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input Form */}
            <form onSubmit={handleSubmit} className="p-3 bg-zinc-50 dark:bg-zinc-950 border-t border-zinc-100 dark:border-white/5 flex gap-2">
              <input
                ref={inputRef}
                required
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Nuroxa Concierge..."
                className="flex-1 bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-white/5 focus:border-amber-500/40 dark:focus:border-amber-500/40 rounded-xl px-4 py-2.5 outline-none text-xs text-zinc-800 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-600 shadow-inner transition"
              />
              <button
                type="submit"
                disabled={loading}
                className="p-2.5 bg-amber-500 hover:bg-amber-400 disabled:bg-zinc-300 dark:disabled:bg-zinc-800 text-zinc-950 rounded-xl transition cursor-pointer flex items-center justify-center shadow-md shadow-amber-500/10 hover:shadow-amber-500/20 active:scale-[0.96] border-none"
              >
                <Send size={13} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-4 bg-amber-500 hover:bg-amber-400 text-zinc-950 rounded-full transition shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 active:scale-95 flex items-center justify-center cursor-pointer border-none relative group"
        title="Open AI Concierge"
      >
        <MessageSquareText size={20} className={`transition-all duration-300 ${isOpen ? "rotate-90 opacity-0 scale-50" : "opacity-100 scale-100"}`} />
        <Sparkles size={20} className={`absolute transition-all duration-300 ${isOpen ? "opacity-100 scale-100 rotate-0" : "opacity-0 scale-50 rotate-90"}`} />
        
        {/* Soft pulse ring when closed */}
        {!isOpen && (
          <span className="absolute inset-0 rounded-full border-2 border-amber-500 animate-ping opacity-25" />
        )}
      </button>
      
    </div>
  );
}
