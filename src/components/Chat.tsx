/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { Send, User, Bot, Loader2 } from 'lucide-react';
import { Message, Persona } from '../types';
import { cn } from '../lib/utils';

interface ChatProps {
  messages: Message[];
  onSendMessage: (content: string) => void;
  isLoading: boolean;
  activePersona: Persona;
}

export default function Chat({ messages, onSendMessage, isLoading, activePersona }: ChatProps) {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="flex flex-col h-full bg-stone-50 overflow-hidden border-l border-stone-200">
      {/* Header */}
      <div className="px-6 py-4 border-bottom border-stone-200 bg-white flex items-center gap-4 shrink-0 shadow-sm z-10">
        <div className={cn("w-10 h-10 rounded-full flex items-center justify-center text-xl shadow-inner", activePersona.color)}>
          {activePersona.avatar}
        </div>
        <div>
          <h2 className="font-semibold text-stone-900 leading-none">{activePersona.name}</h2>
          <p className="text-xs text-stone-500 mt-1">{activePersona.role}</p>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth">
        <AnimatePresence initial={false}>
          {messages.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="h-full flex flex-col items-center justify-center text-stone-400 text-center space-y-4"
            >
              <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center text-3xl grayscale opacity-50">
                {activePersona.avatar}
              </div>
              <p className="max-w-xs">
                How can I help you today as your <strong>{activePersona.name}</strong>?
              </p>
            </motion.div>
          )}
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={cn(
                "flex w-full items-start gap-3",
                message.role === 'user' ? "flex-row-reverse" : "flex-row"
              )}
            >
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center shrink-0 border text-sm",
                message.role === 'user' 
                  ? "bg-white border-stone-200 text-stone-600" 
                  : cn(activePersona.color, "border-transparent text-white shadow-sm")
              )}>
                {message.role === 'user' ? <User size={14} /> : activePersona.avatar}
              </div>
              <div className={cn(
                "max-w-[80%] rounded-2xl px-4 py-3 shadow-xs",
                message.role === 'user'
                  ? "bg-stone-900 text-stone-50 rounded-tr-none"
                  : "bg-white border border-stone-100 text-stone-800 rounded-tl-none prose prose-stone prose-sm"
              )}>
                {message.role === 'assistant' ? (
                   <div className="markdown-body">
                    <ReactMarkdown>{message.content}</ReactMarkdown>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap">{message.content}</p>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Input */}
      <div className="p-6 bg-white border-t border-stone-200 shrink-0">
        <form onSubmit={handleSubmit} className="relative group">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder={`Message ${activePersona.name}...`}
            className="w-full bg-stone-50 border border-stone-200 rounded-2xl px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-stone-900/10 focus:border-stone-900 transition-all resize-none min-h-[56px] max-h-32"
            rows={1}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className={cn(
              "absolute right-2 bottom-2 w-10 h-10 rounded-xl flex items-center justify-center transition-all",
              isLoading || !input.trim() 
                ? "text-stone-300 pointer-events-none" 
                : "bg-stone-900 text-stone-50 hover:bg-stone-800 active:scale-95"
            )}
          >
            {isLoading ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
          </button>
        </form>
        <p className="text-[10px] text-stone-400 mt-2 text-center">
          Powered by Gemini 3.1 Pro • AI can be inaccurate.
        </p>
      </div>
    </div>
  );
}
