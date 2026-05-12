/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { PERSONAS, Persona } from '../types';
import { cn } from '../lib/utils';
import { BookOpen, Coffee, Cpu, MessageSquare, Scale } from 'lucide-react';

interface SidebarProps {
  activeId: string;
  onSelect: (persona: Persona) => void;
}

export default function Sidebar({ activeId, onSelect }: SidebarProps) {
  return (
    <div className="w-80 h-full flex flex-col bg-white shrink-0">
      <div className="p-6 border-bottom border-stone-100 flex items-center justify-between">
        <h1 className="text-xl font-bold text-stone-900 tracking-tight flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-stone-900 text-white flex items-center justify-center text-xs">
            LA
          </div>
          Lencho AI
        </h1>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <div className="px-3 mb-2 text-[10px] font-bold text-stone-400 uppercase tracking-widest">
          Available Personas
        </div>
        {PERSONAS.map((persona) => (
          <button
            key={persona.id}
            onClick={() => onSelect(persona)}
            className={cn(
              "w-full flex items-start gap-3 px-4 py-4 rounded-xl transition-all text-left group",
              activeId === persona.id 
                ? "bg-stone-50 ring-1 ring-stone-900/5 shadow-xs" 
                : "hover:bg-stone-50/50"
            )}
          >
            <div className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center text-xl shrink-0 transition-transform group-hover:scale-110",
              persona.color,
              activeId === persona.id ? "shadow-md" : "opacity-80 grayscale-[0.3]"
            )}>
              {persona.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className={cn(
                  "font-semibold text-sm transition-colors",
                  activeId === persona.id ? "text-stone-900" : "text-stone-500 group-hover:text-stone-700"
                )}>
                  {persona.name}
                </span>
                {activeId === persona.id && (
                  <motion.div 
                    layoutId="active-dot" 
                    className="w-1.5 h-1.5 rounded-full bg-stone-900"
                  />
                )}
              </div>
              <p className="text-xs text-stone-400 mt-0.5 line-clamp-1">{persona.role}</p>
              <p className="text-[11px] text-stone-400 mt-1 line-clamp-2 leading-relaxed opacity-0 transition-opacity group-hover:opacity-100 h-0 group-hover:h-auto">
                {persona.description}
              </p>
            </div>
          </button>
        ))}
      </div>

      <div className="p-6 border-t border-stone-100 bg-stone-50/50">
        <div className="flex items-center gap-3 p-3 rounded-lg bg-white border border-stone-100">
           <div className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-stone-400">
             <MessageSquare size={16} />
           </div>
           <div className="text-[11px] text-stone-500 font-medium">
             Current model: <span className="text-stone-900">Gemini 3.1 Pro</span>
           </div>
        </div>
      </div>
    </div>
  );
}
