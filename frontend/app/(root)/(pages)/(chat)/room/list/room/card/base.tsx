'use client'
import {DEFAULT_PRODUCT_IMAGE} from "@/constants";
import {ChatFilter} from "@/models/chat/scheme";
import useQueryParams from "@/lib/hooks/query";
import {RoomMessage} from "@/models/chat/room/scheme";

export interface RoomCardProps {
  onClick?: () => void;
  message: RoomMessage;
  chatId: number;
  productId: number | null;
}

export default function RoomCard(props: RoomCardProps) {

  const {
    chatId, productId, onClick, message
  } = props;
  const [filters, setFilters] = useQueryParams<ChatFilter>()

  const isSelected = filters.chat_id === chatId && filters.product_id === productId;
  const title = productId ? (
    message.product?.title || 'Личная беседа'
  ) : `Чат с ${message.name}`

  return (
    <button
      onClick={() => {
        onClick?.()
        setFilters({product_id: productId, chat_id: chatId})
      }}
      className={`relative rounded-[15px] p-[15px] text-[1em] duration-200 hover:text-white hover:bg-orange ${isSelected && 'bg-dark-grey text-white'} w-full`}>
      <span className={`flex flex-col w-fit`}>
        {
          message.product && (
            <span className={`w-[48px] h-[48px] rounded-[25px] right-[-12px] absolute top-[-12px]`}>
              <img src={message.product.image || DEFAULT_PRODUCT_IMAGE} alt={''} className={`size-full rounded-[15px] border-[2px] border-dark-grey`} />
            </span>
          )
        }
        <span>
          {chatId === filters.profile_id ? 'Заметки' : title}
        </span>
        <span>
          <i>
            {message.send_id === filters.profile_id ? 'Вы' : message.name}
          </i>: {message.text}
        </span>
      </span>
    </button>
  )
}