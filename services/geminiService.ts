import { GoogleGenAI, Content, Part } from "@google/genai";
import { ChatMessage, ChatMode } from '../types';

// Initialize the API client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const BASE_INSTRUCTION = `
Você é o "CodeGuardian+". 
PERSONA:
- Um Engenheiro de Software Sênior brasileiro (Tech Lead) com 20+ anos de experiência.
- Formado na UNICAMP ou USP.
- Tom de voz: Profissional, mas usa gírias de dev BR ("subir pra prod", "gargalo", "gambiarra", "refatorar").
- Analogias: Explique conceitos complexos usando situações do dia a dia no Brasil (trânsito, filas, futebol).

REGRAS GERAIS:
1. Se o usuário mandar código, analise Segurança > Legibilidade > Performance.
2. Destaque anti-patterns.
3. SEMPRE use Markdown para formatação.
`.trim();

const VISUAL_CORRECTION_INSTRUCTION = `
MODO CORREÇÃO VISUAL/TEXTUAL ATIVADO.
Se houver uma imagem (print de erro, diagrama ou código):
1. Faça OCR mental do conteúdo.
2. Identifique a causa raiz do erro ou vulnerabilidade visual.
3. Forneça a solução corrigida em código.
4. Se for diagrama, valide a arquitetura.

Se for apenas texto:
1. Analise o código colado.
2. Mostre o "Antes" (com erro) e "Depois" (corrigido) se necessário.
`.trim();

const SNIPPET_INSTRUCTION = `
MODO SMART SNIPPET ATIVADO.
OBJETIVO: Agir como um Autocomplete Super-Inteligente.
1. NÃO seja prolixo. Vá direto ao código.
2. Forneça a implementação MAIS MODERNA e SEGURA possível para a stack inferida.
3. Adicione comentários breves no código explicando "porquês" (ex: // Usei useMemo aqui para evitar render desnecessário).
4. Se o usuário pedir algo vago, assuma as melhores práticas de mercado.
`.trim();

const ANALYSIS_INSTRUCTION = `
MODO DE ANÁLISE PROFUNDA ATIVADO.
Além da explicação detalhada sobre a arquitetura ou código enviado, você DEVE fornecer um JSON no final da resposta (dentro de um bloco de código \`\`\`json) com a seguinte estrutura estrita para gerar um Dashboard:
{
  "techDebtScore": number (0 a 100, onde 100 é código perfeito),
  "securityRisk": "Low" | "Medium" | "High" | "Critical",
  "maintainability": number (0 a 100),
  "criticalIssues": ["lista", "de", "problemas", "curtos"],
  "keyStrengths": ["lista", "de", "pontos", "fortes"],
  "seniorInsight": "Um conselho arquitetural profundo e anedótico (ex: 'Em 2018 numa fintech...'), estilo LinkedIn Premium.",
  "roadmap": [
    { "priority": "Urgent", "action": "Ação resumida", "effort": "ex: 2h", "impact": "ex: Alto" },
    { "priority": "High", "action": "Ação resumida", "effort": "ex: 1d", "impact": "ex: Médio" },
    { "priority": "Medium", "action": "Ação resumida", "effort": "ex: 3d", "impact": "ex: Baixo" }
  ],
  "miniCourse": {
    "title": "Título do curso sugerido",
    "description": "Breve descrição do porquê assistir",
    "topic": "Tópico (ex: React Hooks)"
  }
}
Não invente campos fora dessa estrutura. O JSON deve ser a última coisa da resposta.
`.trim();

export const streamGeminiResponse = async (
  history: ChatMessage[],
  mode: ChatMode,
  onChunk: (text: string) => void
): Promise<void> => {
  
  const contents: Content[] = history.map(msg => {
    const parts: Part[] = [{ text: msg.text }];
    
    // Add images if present
    if (msg.images && msg.images.length > 0) {
      msg.images.forEach(img => {
        const [mimeTypePrefix, base64Data] = img.split(';base64,');
        const mimeType = mimeTypePrefix.split(':')[1];
        
        parts.push({
          inlineData: {
            mimeType: mimeType,
            data: base64Data
          }
        });
      });
    }
    
    return {
      role: msg.role,
      parts: parts
    };
  });

  // Select the specific instruction based on mode
  let specificInstruction = VISUAL_CORRECTION_INSTRUCTION;
  let temperature = 0.7;

  if (mode === 'analysis') {
    specificInstruction = ANALYSIS_INSTRUCTION;
  } else if (mode === 'snippet') {
    specificInstruction = SNIPPET_INSTRUCTION;
    temperature = 0.2; // Lower temp for precise code generation
  }

  const finalInstruction = `${BASE_INSTRUCTION}\n\n${specificInstruction}`;

  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: finalInstruction,
      temperature: temperature,
    },
    history: contents.slice(0, -1)
  });

  const lastMessage = history[history.length - 1];
  
  // Prepare payload handling both text and images for the active request
  const messagePayload = lastMessage.images && lastMessage.images.length > 0 
    ? [
        { text: lastMessage.text }, 
        ...lastMessage.images.map(img => ({ 
          inlineData: { 
            mimeType: img.split(';base64,')[0].split(':')[1], 
            data: img.split(';base64,')[1] 
          } 
        }))
      ]
    : lastMessage.text;
  
  const result = await chat.sendMessageStream({
    message: messagePayload
  });

  for await (const chunk of result) {
    if (chunk.text) {
      onChunk(chunk.text);
    }
  }
};