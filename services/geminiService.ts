import { GoogleGenAI } from "@google/genai";
import { Vehicle, MaintenanceRecord } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Analyze vehicle health and suggest next steps
export const analyzeVehicleHealth = async (
  vehicle: Vehicle, 
  history: MaintenanceRecord[]
): Promise<string> => {
  const model = "gemini-3-flash-preview";
  
  const historyText = history
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .map(h => `- ${h.date}: ${h.type} a ${h.mileageAtService}km (R$${h.cost}). Obs: ${h.notes}`)
    .join("\n");

  const prompt = `
    Você é um mecânico chefe especialista e consultor automotivo.
    Analise os dados deste veículo e seu histórico de manutenção.
    
    Veículo: ${vehicle.make} ${vehicle.model} (${vehicle.year}), Kilometragem atual: ${vehicle.currentMileage}km.
    
    Histórico de Manutenção:
    ${historyText.length > 0 ? historyText : "Nenhum histórico registrado ainda."}
    
    Por favor, forneça:
    1. Uma análise breve do estado provável do veículo.
    2. Quais manutenções preventivas devem ser prioridade agora considerando a kilometragem atual e o histórico (ou falta dele).
    3. Uma estimativa de quando a próxima grande revisão deve ocorrer.
    
    Responda em formato Markdown, seja direto, amigável e use emojis para facilitar a leitura no celular. Fale português do Brasil.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });
    return response.text || "Não foi possível gerar a análise no momento.";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "Erro ao conectar com o consultor IA. Verifique sua chave de API.";
  }
};

// Chat functionality for general questions
export const askMechanic = async (question: string, context?: string): Promise<string> => {
    const model = "gemini-3-flash-preview";
    
    const prompt = `
      Você é um mecânico experiente e honesto. O usuário tem uma dúvida.
      Contexto do carro (se houver): ${context || "Genérico"}
      
      Pergunta do usuário: "${question}"
      
      Responda de forma curta, prática e segura. Se for algo perigoso, recomende ir a uma oficina imediatamente.
    `;
  
    try {
      const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
      });
      return response.text || "Sem resposta.";
    } catch (error) {
      console.error("Gemini Chat Error:", error);
      return "Erro no chat.";
    }
  };
