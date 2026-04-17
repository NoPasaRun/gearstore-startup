'use client'

import useQueryParams from "@/lib/hooks/query";
import {ChatFilter} from "@/models/chat/scheme";
import {useDelete, useFetch, usePost} from "@/lib/hooks/api";
import {API_ROUTES as a_router} from "@/constants";
import {useEffect, useRef, useState} from "react";
import ModalComplaint from "@/components/complex/modal/complaint/base";
import {ModalRef} from "@/components/complex/modal/base";
import {useQueryClient} from "@tanstack/react-query";
import {setQueryData} from "@/lib/functions/client";
import {GetRoom} from "@/models/chat/room/scheme";

export default function ChatHeader() {

  const client = useQueryClient();
  const [filters] = useQueryParams<ChatFilter>()
  const buttonRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null)
  const [isOpen, setIsOpen] = useState(false);
  const modalRef = useRef<ModalRef>(null)

  const {data: rooms} = useFetch<{[id: number]: GetRoom}>(
    a_router.list.room, undefined, {enabled: false}
  )

  const setBlockValue = (value: boolean) => {
    if (!rooms?.[filters.chat_id]) return;
    setQueryData<{[id: number]: GetRoom}>(
      client, [a_router.list.room, undefined],
      {...rooms, [filters.chat_id]: {
        ...rooms[filters.chat_id],
        blocked: {local: value, remote: false},
      }},
      "set"
    )
  }

  const block = usePost<undefined, {}, undefined>(
    a_router.create.block(filters.chat_id), undefined, {
      onSuccess: _ => setBlockValue(true)
    }
  )
  const unblock = useDelete<undefined, {}, undefined>(
    a_router.delete.block(filters.chat_id), undefined, {
      onSuccess: _ => setBlockValue(false)
    }
  )

  const isBlocked = rooms?.[filters.chat_id] === undefined ? false : rooms[filters.chat_id].blocked.local;
  const message = rooms?.[filters.chat_id]?.message
  const title = filters.chat_id !== filters.profile_id ? (
    message?.name ? `Чат с ${message?.name}` : 'Новый чат'
  ) : 'Заметки'

  useEffect(() => {

    if (!listRef.current || !buttonRef.current) return;
    const listContainer = listRef.current;
    const buttonContainer = buttonRef.current

    const close = (e: Event) => {
      const target = e.target as Element;
      const fc = listContainer.contains(target) || listContainer === target;
      const sc = buttonContainer.contains(target) || listContainer === target;
      if (fc || sc) return;
      setIsOpen(false);
    }

    window.addEventListener('mousedown', close)
    window.addEventListener('touchstart', close)
    return () => {
      window.removeEventListener('mousedown', close)
      window.removeEventListener('touchstart', close)
    }
  })

  return (
    <div className="flex justify-between p-[20px] border-b-[1px] border-grey relative">
      <h3>{title}</h3>
      <div
        ref={buttonRef}
        onClick={() => setIsOpen(prev => !prev)}
        className="circle w-[32px] bg-grey cursor-pointer flex justify-center group hover:bg-dark-grey duration-200">
        <div className={'flex flex-col w-[15%] h-full justify-between py-[6px]'}>
          {[1, 2, 3].map(k =>
            <span key={k} className={'circle bg-dark-grey group-hover:bg-crystal duration-200'}></span>
          )}
        </div>
      </div>
      <ul
        ref={listRef}
        className={`absolute duration-200 z-low ${!isOpen && 'scale-[0]'} top-[100%] right-[5%] bg-grey rounded-[15px] border-[2px] border-dark-grey hover:border-crystal`}>
        <li
          onClick={() => {
            isBlocked ? unblock.mutate({}) : block.mutate({})
          }}
          className={`btn-primary cursor-pointer p-[15px] rounded-[14px]`}>
          {isBlocked ? 'Разблокировать чат' : 'Заблокировать чат'}
        </li>
        {filters.product_id && (
          <li
            onClick={() => modalRef.current?.open(
              '', undefined, 'Отправить жалобу'
            )}
            className={`btn-primary cursor-pointer p-[15px] rounded-[14px]`}>
            Оставить жалобу на товар
          </li>
        )}
      </ul>
      {filters.product_id && (
        <ModalComplaint
          ref={modalRef}
          productId={filters.product_id}
        />
      )}
    </div>
  )
}