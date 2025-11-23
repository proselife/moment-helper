export enum ToneType {
  REALISTIC = '生活碎碎念',
  EMOTIONAL = '深夜走心',
  MINIMALIST = '极简高冷',
  LITERARY = '内敛文艺',
  WITTY = '幽默调侃'
}

export interface GeneratedOption {
  content: string;
  // Removed tags as per user request for WeChat Moments style
  emojiMood: string;
}

export interface MomentResponse {
  options: GeneratedOption[];
}

export enum AppMode {
  IMAGE_TO_TEXT = 'IMAGE_TO_TEXT',
  TEXT_OPTIMIZATION = 'TEXT_OPTIMIZATION'
}

export interface ImageFile {
  id: string;
  file: File;
  previewUrl: string;
  base64: string;
}