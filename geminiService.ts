import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ToneType, MomentResponse } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: "AIzaSyBISCn_z4LTkFf9bd7xc1eEdMhZCtoZXaM",
});

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    options: {
      type: Type.ARRAY,
      description: "A list of 3 distinct copywriting options.",
      items: {
        type: Type.OBJECT,
        properties: {
          content: {
            type: Type.STRING,
            description: "The main text content for the social media post.",
          },
          emojiMood: {
            type: Type.STRING,
            description: "A single emoji representing the mood of this option.",
          },
        },
        required: ["content", "emojiMood"],
      },
    },
  },
  required: ["options"],
};

/**
 * Generates captions based on uploaded images.
 */
export const generateCaptionsFromImages = async (
  base64Images: string[],
  tone: ToneType,
  context?: string
): Promise<MomentResponse> => {
  const model = "gemini-2.5-flash";

  const prompt = `
    你是一个深谙微信朋友圈文化的普通人，而非营销号或网红。请根据提供的图片和背景信息，创作3条朋友圈文案。
    
    要求的风格：${tone}
    用户额外背景：${context || "无"}
    
    核心原则（非常重要）：
    1. **拒绝小红书风**：不要堆砌Emoji，不要浮夸的感叹号，不要“绝绝子”等网络营销词汇。
    2. **真实接地气**：文案要像是一个真实的朋友在分享生活，可以平淡、可以碎碎念、也可以走心。
    3. **内敛有质感**：如果是文艺或走心风格，要含蓄、有余味，避免矫情。
    4. **禁止标签**：微信朋友圈通常不使用 #话题，请**绝对不要**在文案中包含任何hashtag (#)。
    5. **Emoji使用克制**：每条文案最多包含1个Emoji，或者完全不用，位置要自然。
    6. **排版**：适合手机阅读，该换行时换行，不要挤在一起。

    请生成3条完全不同角度的文案供选择。
  `;

  const parts = base64Images.map((b64) => ({
    inlineData: {
      mimeType: "image/jpeg",
      data: b64,
    },
  }));

  parts.push({ text: prompt } as any);

  try {
    const response = await ai.models.generateContent({
      model,
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        systemInstruction:
          "You are a user's authentic self on WeChat Moments. You write grounded, realistic, and sometimes minimalist posts. You DO NOT use hashtags.",
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as MomentResponse;
    }
    throw new Error("No text response from Gemini");
  } catch (error) {
    console.error("Error generating captions:", error);
    throw error;
  }
};

/**
 * Optimizes existing text draft.
 */
export const optimizeTextDraft = async (
  draft: string,
  tone: ToneType
): Promise<MomentResponse> => {
  const model = "gemini-2.5-flash";

  const prompt = `
    你是一个文字审美很好的朋友。用户写了一段朋友圈草稿，觉得文笔不够好，请帮其润色。
    
    原始内容：${draft}
    目标风格：${tone}
    
    润色要求：
    1. **去油腻/去营销感**：让文字回归生活本真，去掉浮夸的形容词。
    2. **风格化**：
       - 如果是“生活碎碎念”，要像在和老友聊天。
       - 如果是“深夜走心”或“内敛文艺”，要挖掘情绪的深度，但不要无病呻吟。
       - 如果是“极简高冷”，要惜字如金，留白。
    3. **严禁Hashtag**：绝对不要加 #标签。
    4. **克制Emoji**：尽量少用或不用，保持干净。
    
    请提供3个不同的优化版本。
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        systemInstruction:
          "You are a helpful editor optimizing text for WeChat Moments. Keep it simple, authentic, and tag-free.",
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as MomentResponse;
    }
    throw new Error("No text response from Gemini");
  } catch (error) {
    console.error("Error optimizing text:", error);
    throw error;
  }
};
