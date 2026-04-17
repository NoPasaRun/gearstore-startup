export type allowed = "image" | "video" | "audio";

export interface Attachment {
  name: string;
  document: string;
  type: allowed;
}

export interface ChatFilter {
  chat_id: number;
  product_id: number | null;
  profile_id: number;
}