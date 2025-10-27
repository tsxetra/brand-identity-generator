
import { GoogleGenAI, Type, Chat } from "@google/genai";
import type { BrandIdentity, ColorInfo, TypographyInfo } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const brandIdentitySchema = {
  type: Type.OBJECT,
  properties: {
    colorPalette: {
      type: Type.ARRAY,
      description: "A 5-color palette. Include hex codes, descriptive names (e.g., 'Midnight Blue'), and usage notes (e.g., 'Primary background', 'Accent color for buttons').",
      items: {
        type: Type.OBJECT,
        properties: {
          hex: { type: Type.STRING },
          name: { type: Type.STRING },
          usage: { type: Type.STRING },
        },
        required: ["hex", "name", "usage"],
      },
    },
    typography: {
      type: Type.OBJECT,
      description: "A pairing of two Google Fonts, one for headers and one for body text.",
      properties: {
        headerFont: { type: Type.STRING },
        bodyFont: { type: Type.STRING },
      },
      required: ["headerFont", "bodyFont"],
    },
    logoPrompts: {
        type: Type.OBJECT,
        description: "Detailed prompts for an AI image generator.",
        properties: {
            primary: { type: Type.STRING, description: "A detailed prompt for a primary, iconic logo. Describe style (e.g., minimalist, geometric, illustrative), subject matter, and mood." },
            secondary: { type: Type.ARRAY, description: "Two detailed prompts for secondary brand marks or icons, derived from or complementing the primary logo.", items: { type: Type.STRING } }
        },
        required: ["primary", "secondary"]
    }
  },
  required: ["colorPalette", "typography", "logoPrompts"],
};

export const generateBrandIdentity = async (mission: string): Promise<BrandIdentity> => {
  const prompt = `
    Based on the company mission: "${mission}", generate a comprehensive brand identity.

    1.  **Color Palette:** Create a cohesive 5-color palette. Provide hex codes, descriptive names (e.g., 'Midnight Blue'), and clear usage notes (e.g., 'Primary background', 'Accent color for buttons').
    2.  **Typography:** Suggest a Google Font pairing. One font for headers (impactful, reflects the brand) and one for body text (legible, complements the header font).
    3.  **Logo Prompts:** Provide three distinct, detailed text prompts for an AI image generation model to create logos.
        - One prompt for a primary logo that is iconic, simple, and memorable.
        - Two prompts for secondary brand marks, which could be variations, simpler icons, or wordmarks that complement the primary logo.
        
    The prompts should be rich in detail, describing visual elements, style (e.g., minimalist, geometric, illustrative, vintage), color feeling, and overall mood.
  `;
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-pro',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: brandIdentitySchema,
    },
  });

  const parsedJson = JSON.parse(response.text);

  // Basic validation
  if (!parsedJson.colorPalette || !parsedJson.typography || !parsedJson.logoPrompts) {
      throw new Error("Invalid response structure from API");
  }

  return parsedJson as BrandIdentity;
};


export const generateImage = async (prompt: string): Promise<string> => {
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: `${prompt}, vector logo, flat design, high resolution, on a clean white background`,
        config: {
            numberOfImages: 1,
            outputMimeType: 'image/png',
            aspectRatio: '1:1',
        },
    });

    if (!response.generatedImages || response.generatedImages.length === 0) {
        throw new Error("Image generation failed");
    }

    const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
    return `data:image/png;base64,${base64ImageBytes}`;
};

export const initChat = (mission: string, identity: BrandIdentity): Chat => {
    const systemInstruction = `
        You are a friendly and knowledgeable brand strategy assistant.
        The user has just generated a brand identity for their company.
        
        Company Mission: "${mission}"
        
        Brand Colors:
        ${identity.colorPalette.map(c => `- ${c.name} (${c.hex}): ${c.usage}`).join('\n')}
        
        Brand Fonts:
        - Header: ${identity.typography.headerFont}
        - Body: ${identity.typography.bodyFont}
        
        Your role is to answer questions about this new brand, suggest marketing ideas, or provide any other brand-related advice. Be concise and helpful.
    `;
    
    return ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: systemInstruction,
        },
    });
};

export const sendMessage = async (chat: Chat, message: string): Promise<string> => {
    const response = await chat.sendMessage({ message });
    return response.text;
};
