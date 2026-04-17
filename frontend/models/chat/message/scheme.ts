import {Attachment} from "@/models/chat/scheme";

export interface CreateMessage {
  text: string;
  attachments: Attachment[];
  product_id: number | null;
}

export interface GetMessage {
  text: string;
  created_at: string;
  attachments: Attachment[];
  dest_id: number;
  send_id: number;
  isLoading?: boolean;
}