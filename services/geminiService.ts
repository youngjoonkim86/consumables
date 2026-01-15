
import { GoogleGenAI, Type } from "@google/genai";

export const analyzePartPhoto = async (base64Image: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image.split(',')[1] || base64Image,
            },
          },
          {
            text: "Analyze this machine part. Identify the component type, its likely function, and look for any obvious signs of damage or wear. Provide the output in Korean JSON format with 'componentType', 'likelyFunction', and 'conditionNotes' fields."
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            componentType: { type: Type.STRING },
            likelyFunction: { type: Type.STRING },
            conditionNotes: { type: Type.STRING }
          },
          required: ["componentType", "likelyFunction", "conditionNotes"]
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      componentType: "분석 실패",
      likelyFunction: "이미지를 분석할 수 없습니다.",
      conditionNotes: "네트워크 오류 또는 지원되지 않는 형식입니다."
    };
  }
};
