'use client'

import {useWebsocket} from "@/lib/hooks/ws";
import {ChatFilter} from "@/models/chat/scheme";
import {API_ROUTES as a_router} from "@/constants";
import {setQueryData} from "@/lib/functions/client";
import {useQueryClient} from "@tanstack/react-query";
import {useFetch} from "@/lib/hooks/api";
import {useState} from "react";
import RoomCard from "./card/base";
import useQueryParams from "@/lib/hooks/query";
import {GetRoom, RoomMessage} from "@/models/chat/room/scheme";
import {GetMessage} from "@/models/chat/message/scheme";


export default function RoomList() {

  const [visibility, setVisibility] = useState(false);
  const listStyle = "flex flex-col absolute size-full gap-[20px] duration-200"
  const [filters] = useQueryParams<ChatFilter>()

  const client = useQueryClient()
  const {data: rooms} = useFetch<{[id: number]: GetRoom}>(a_router.list.room)
  const [showAll, setShowAll] = useState(true)

  const getProductChats = (chat_id?: number) => {
    return chat_id ? rooms?.[chat_id]?.chats || {} : {}
  }

  const updateRoom = (data: RoomMessage, chat_product_id: number | 'null') => {
    const productChats = getProductChats(data.send_id);
    setQueryData<{[id: number]: GetRoom}>(
      client, [a_router.list.room, undefined],
      {
        [data.send_id]: {
          message: data,
          name: data.name,
          blocked: {local: false, remote: false},
          chats: {
              ...productChats,
              [chat_product_id]: data
          }
        }
      }, "update"
    )
  }

  const updateMessages = (data: RoomMessage) => {
    setQueryData<GetMessage[]>(
      client, [a_router.list.message(filters.chat_id), {product_id: filters.product_id}],
      data, "push"
    )
  }

  useWebsocket<RoomMessage>(
    a_router.ws.chat,
    {
      onSuccess: res => {
        const chatProductId = res.data.product?.id || 'null';
        updateRoom(res.data, chatProductId)
        updateMessages(res.data)
      }
    }
  )

  return (
    <>
      <div className={`flex flex-1 flex-col bg-crystal gap-[10px] z-low max-s:absolute max-s:size-full pr-[12px] overflow-y-auto overflow-x-hidden origin-top-center duration-200 ${!visibility && 'max-s:scale-[0]'}`}>
        <span
          onClick={() => setShowAll(true)}
          className={`btn-primary duration-200 mb-[10px] ${showAll && 'translate-x-[-100%] opacity-0'}`}>
          Назад
        </span>
        <div className="flex-1 relative">
          {
            <>
              <ul
                className={`${listStyle} ${!showAll && 'translate-x-[100%] opacity-0'}`}>
                {
                  rooms && Object.entries(rooms).map(([destId, room]) => (
                      <li key={destId} onClick={() => setVisibility(false)}>
                        <RoomCard
                          chatId={Number(destId)}
                          productId={room.message.product?.id || null}
                          onClick={() => setShowAll(false)}
                          message={room.message}
                        />
                      </li>
                    )
                  )
                }
              </ul>
              <ul
                className={`${listStyle} ${showAll && 'translate-x-[100%] opacity-0'}`}>
                {
                  Object.entries<RoomMessage>(
                    getProductChats(filters.chat_id)
                  ).map(([chatProductId, message]) => (
                      <li key={chatProductId} onClick={() => setVisibility(false)}>
                        <RoomCard
                          chatId={filters.chat_id}
                          productId={Number(chatProductId) || null}
                          message={message}
                        />
                      </li>
                    )
                  )
                }
              </ul>
            </>
          }
        </div>
      </div>
      {
        <h3
          className={`text-center cursor-pointer duration-200 scale-[0] ${!visibility && 'max-s:scale-[1]'} min-s:absolute`}
          onClick={() => setVisibility(true)}>
          Открыть список комнат
        </h3>
      }
    </>
  )
}