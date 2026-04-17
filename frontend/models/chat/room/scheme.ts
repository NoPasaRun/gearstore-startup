import {GetMessage} from "@/models/chat/message/scheme";

export interface RoomMessage extends GetMessage {
  name: string
  product: {
    id: number;
    image: string;
    title: string;
    price: number;
  } | null;
}

export interface GetRoom {
  message: RoomMessage;
  blocked: {
    remote: boolean;
    local: boolean;
  }
  chats: Record<number | 'null', RoomMessage>
}
