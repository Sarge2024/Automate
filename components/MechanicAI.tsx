import React, { useState } from 'react';
import { Vehicle, MaintenanceRecord } from '../types';
import { analyzeVehicleHealth, askMechanic } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

interface MechanicAIProps {
  activeVehicle: Vehicle | null;
  records: MaintenanceRecord[];
}

const MechanicAI: React.FC<MechanicAIProps> = ({ activeVehicle, records }) => {
  const [analysis, setAnalysis] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'ai', text: string}[]>([]);

  const handleFullAnalysis = async () => {
    if (!activeVehicle) return;
    setIsLoading(true);
    const vehicleRecords = records.filter(r => r.vehicleId === activeVehicle.id);
    const result = await analyzeVehicleHealth(activeVehicle, vehicleRecords);
    setAnalysis(result);
    setIsLoading(false);
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    setChatInput('');
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    
    setIsLoading(true);
    
    const context = activeVehicle 
      ? `${activeVehicle.make} ${activeVehicle.model} ${activeVehicle.year}, ${activeVehicle.currentMileage}km` 
      : undefined;

    const response = await askMechanic(userMsg, context);
    
    setChatHistory(prev => [...prev, { role: 'ai', text: response }]);
    setIsLoading(false);
  };

  if (!activeVehicle && chatHistory.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-500">
        <i className="fa-solid fa-car-on text-4xl mb-4"></i>
        <p>Selecione um veículo para iniciar a análise.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-2">
      {/* Header Area */}
      <div className="bg-gradient-to-r from-brand-600 to-brand-500 text-white p-6 rounded-3xl shadow-lg">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <i className="fa-solid fa-robot"></i> AutoMate AI
        </h2>
        <p className="opacity-90 mt-1 text-sm">
          {activeVehicle 
            ? `Consultor ativo para: ${activeVehicle.model}` 
            : "Consultor mecânico geral"}
        </p>
      </div>

      {/* Quick Actions */}
      {activeVehicle && (
        <div className="grid grid-cols-1 gap-4">
          <button
            onClick={handleFullAnalysis}
            disabled={isLoading}
            className="flex items-center justify-between p-4 bg-white border border-brand-100 rounded-2xl shadow-sm active:scale-95 transition-transform"
          >
            <div className="flex items-center gap-3">
              <div className="bg-emerald-100 text-emerald-600 w-10 h-10 rounded-full flex items-center justify-center">
                <i className="fa-solid fa-stethoscope"></i>
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-gray-800">Check-up Completo</h3>
                <p className="text-xs text-gray-500">Analisar histórico e quilometragem</p>
              </div>
            </div>
            <i className="fa-solid fa-chevron-right text-gray-300"></i>
          </button>
        </div>
      )}

      {/* Analysis Result */}
      {analysis && (
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 animate-fade-in">
          <div className="flex justify-between items-center mb-3">
             <h3 className="font-bold text-gray-800">Relatório Técnico</h3>
             <button onClick={() => setAnalysis('')} className="text-gray-400 hover:text-red-500">
               <i className="fa-solid fa-times"></i>
             </button>
          </div>
          <div className="prose prose-sm prose-blue text-gray-600 leading-relaxed">
            <ReactMarkdown>{analysis}</ReactMarkdown>
          </div>
        </div>
      )}

      {/* Chat Interface */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-[55vh]">
        <div className="bg-gray-50 p-3 border-b border-gray-100">
           <h3 className="text-sm font-semibold text-gray-700">Chat Rápido</h3>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 overscroll-contain">
          {chatHistory.length === 0 && !analysis && (
            <div className="text-center text-gray-400 text-sm mt-10">
              <p>Pergunte sobre barulhos, luzes do painel ou preços médios.</p>
            </div>
          )}
          {chatHistory.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-2xl p-3 text-sm ${
                msg.role === 'user' 
                  ? 'bg-brand-600 text-white rounded-tr-none' 
                  : 'bg-white border border-gray-200 text-gray-700 rounded-tl-none shadow-sm'
              }`}>
                <ReactMarkdown>{msg.text}</ReactMarkdown>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
               <div className="bg-gray-200 text-gray-500 rounded-2xl rounded-tl-none p-3 text-xs animate-pulse">
                 Digitando...
               </div>
            </div>
          )}
        </div>

        <form onSubmit={handleChatSubmit} className="p-3 bg-white border-t border-gray-100 flex gap-2">
          <input 
            type="text" 
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Ex: Qual óleo usar no Corolla 2020?"
            className="flex-1 bg-gray-100 border-0 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none"
          />
          <button 
            type="submit" 
            disabled={isLoading || !chatInput.trim()}
            className="bg-brand-600 text-white w-10 h-10 rounded-xl flex items-center justify-center disabled:opacity-50 hover:bg-brand-700 active:scale-95 transition-transform"
          >
            <i className="fa-solid fa-paper-plane"></i>
          </button>
        </form>
      </div>
    </div>
  );
};

export default MechanicAI;