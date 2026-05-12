/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Chat from './components/Chat';
import { PERSONAS, Persona, Message } from './types';
import { sendMessageStream } from './services/geminiService';

export default function App() {
  const [activePersona, setActivePersona] = useState<Persona>(PERSONAS[0]);
  const [chats, setChats] = useState<Record<string, Message[]>>(() => {
    const saved = localStorage.getItem('persona_chats');
    return saved ? JSON.parse(saved) : {};
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    localStorage.setItem('persona_chats', JSON.stringify(chats));
  }, [chats]);

  const activeMessages = chats[activePersona.id] || [];

  const handleSendMessage = async (content: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: Date.now()
    };

    const updatedMessages = [...activeMessages, userMessage];
    setChats(prev => ({
      ...prev,
      [activePersona.id]: updatedMessages
    }));

    setIsLoading(true);

    try {
      const assistantMessageId = (Date.now() + 1).toString();
      let assistantContent = '';

      // Create a placeholder message for streaming
      setChats(prev => ({
        ...prev,
        [activePersona.id]: [
          ...updatedMessages,
          { id: assistantMessageId, role: 'assistant', content: '', timestamp: Date.now() }
        ]
      }));

      const stream = sendMessageStream(activePersona, activeMessages, content);
      
      for await (const chunk of stream) {
        assistantContent += chunk;
        setChats(prev => {
          const personaMessages = prev[activePersona.id] || [];
          return {
            ...prev,
            [activePersona.id]: personaMessages.map(msg => 
              msg.id === assistantMessageId ? { ...msg, content: assistantContent } : msg
            )
          };
        });
      }
    } catch (error) {
      console.error("Failed to send message:", error);
      // Handle error by adding an error message
      setChats(prev => ({
        ...prev,
        [activePersona.id]: [
          ...(prev[activePersona.id] || []),
          { 
            id: 'error-' + Date.now(), 
            role: 'assistant', 
            content: 'Sorry, I encountered an error. Please check your connection or API key.', 
            timestamp: Date.now() 
          }
        ]
      }));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-white text-stone-900 antialiased">
      <Sidebar 
        activeId={activePersona.id} 
        onSelect={setActivePersona} 
      />
      <main className="flex-1 min-w-0 h-full">
        <Chat 
          messages={activeMessages} 
          onSendMessage={handleSendMessage} 
          isLoading={isLoading}
          activePersona={activePersona}
        />
      </main>
    </div>
  );
}
