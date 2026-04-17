'use client'
import {ICONS} from "@/constants";
import Input from "@/components/simple/input/base";
import React, {
  FormEvent,
  forwardRef,
  useImperativeHandle,
  useRef,
  useState
} from "react";
import {FormRef, InputRef} from "@/lib/types/props";
import {allowed, Attachment, ChatFilter} from "@/models/chat/scheme";
import formUtils from "@/lib/functions/form";
import stringUtils from '@/lib/functions/string'
import {API_ROUTES as a_router} from "@/constants";
import {useFetch, usePost} from "@/lib/hooks/api";
import {useQueryClient} from "@tanstack/react-query";
import {setQueryData} from "@/lib/functions/client";
import useQueryParams from "@/lib/hooks/query";
import {GetRoom, RoomMessage} from "@/models/chat/room/scheme";
import {CreateMessage, GetMessage} from "@/models/chat/message/scheme";


const FormChat = forwardRef<FormRef>((_, ref) => {

  const [attachments, setAttachments] = useState<Attachment[]>([])
  const messageRef = useRef<InputRef>(null)
  const {data: rooms} = useFetch<{[id: number]: GetRoom}>(
    a_router.list.room, undefined, {enabled: false}
  )
  const [filters] = useQueryParams<ChatFilter>()
  const isBlocked = rooms?.[filters.chat_id] === undefined ? false : (
    rooms[filters.chat_id].blocked.local || rooms[filters.chat_id].blocked.remote
  )

  const client = useQueryClient()

  const reset = () => {
    setAttachments([])
    messageRef.current?.reset()
  }

  const setLastMessage = (data: RoomMessage) => {
    const chatProductId = data.product?.id || 'null';
    const productChats = rooms?.[data.dest_id]?.chats || {}
    setQueryData<{[id: number]: GetRoom}>(
      client, [a_router.list.room, undefined],
      {
        [data.dest_id]: {
          message: data,
          name: data.name,
          blocked: {local: false, remote: false},
          chats: {
              ...productChats,
              [chatProductId]: data
          }
        }
      }, "update"
    )
  }

  const send = usePost<GetMessage[], CreateMessage, RoomMessage>(
    a_router.create.message(filters.chat_id),
    [a_router.list.message(filters.chat_id), {product_id: filters.product_id}],
    {
      onSuccess: res => setLastMessage(res.data)
    },
    (oldData: GetMessage[] | undefined, newData: CreateMessage) => {
      reset()
      const [date, time] = (new Date()).toISOString().split("T");
      return [
        ...(oldData || []),
        {
          ...newData,
          send_id: filters.profile_id,
          dest_id: filters.chat_id,
          created_at: `${date} ${time.split('.')[0]}`,
          isLoading: true
        }
      ]
    }, 'pop&push'
  )

  useImperativeHandle(ref, () => ({reset: reset}))

  const colors = {
    'video': 'bg-red',
    'image': 'bg-green',
    'audio': 'bg-blue',
  } as Record<string, string>

  const setNewAttachments = async (files: FileList | null) => {
    if (files === null) return;
    const newAttachments = [] as Attachment[];
    for (const file of files) {
      newAttachments.push({
        document: await stringUtils.fileToBase64(file),
        type: file.type.split('/')[0] as allowed,
        name: file.name
      })
    }
    setAttachments(prev => [...prev, ...newAttachments])
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const form = formUtils.beforeSubmit([messageRef])
    if (!form) return;

    const data = {
      text: form['text'].data.toString(),
      attachments: attachments,
      product_id: filters.product_id
    }
    send.mutate(data)
  }

  return (
    <form
      onSubmit={submit}
      className={'relative flex gap-[20px] p-[20px] items-center bg-grey rounded-[15px] overflow-visible max-xxs:p-[10px] max-xxs:gap-[10px]'}>
      <ul
        className={`flex overflow-x-scroll pt-[12px] gap-[20px] absolute top-[12px] translate-y-[-100%] w-[calc(100%-40px)] custom-scrollbar`}>
          {
          attachments.map((file: Attachment, index: number) => (
            <li
              className={`duration-200 relative text-white p-[5px] rounded-t-[5px] ${colors[file.type]} ${file.type}`}
              key={index}>
                  <span
                    onClick={(e) => {
                      const parent = e.currentTarget.parentElement;
                      setTimeout(() => {
                        parent?.classList.remove('scale-[0]')
                        setAttachments(
                        prev => prev.filter((_, prevIndex) => prevIndex !== index)
                      )}, 200)
                      parent?.classList.add('scale-[0]')
                    }}
                    className={`circle flex-center absolute ${colors[file.type]} right-[0] cursor-pointer translate-y-[calc(-50%-3px)] translate-x-[50%] border-[2px] border-white`}>
                    <ICONS.cross className={'w-[24px] h-[24px] [&>path]:fill-white'}/>
                  </span>
              <span className={'w-max'}>{
                file.name.substring(0, 15) +
                (file.name.length > 20 ? '...' : '') +
                (file.name.substring(file.name.length - 5, file.name.length))
              }</span>
            </li>
          ))
        }
      </ul>
      <div>
        <label htmlFor={'attachments'} className={'flex-center'}>
          <ICONS.paperClip/>
        </label>
        <input
          onChange={async (e) => {
            await setNewAttachments(e.target.files)
            e.target.value = ''
          }}
          className={'hidden'}
          id={'attachments'}
          name={'attachments'}
          type={'file'}
          accept={'image/*, audio/*, video/*'}
          multiple={true}
          disabled={isBlocked}
        />
      </div>
      <Input
        ref={messageRef}
        classNameContainer={'flex-grow-1 max-xxs:w-[60%]'}
        iconBefore={null}
        className={'!bg-crystal'}
        name={'text'}
        disabled={isBlocked}
      />
      <button
        disabled={isBlocked}
        className={'btn-primary btn-secondary hover:bg-dark-grey hover:text-white max-xs:p-[12px] max-xs:rounded-[15px] max-xxs:p-[7px]'}>
        <span className={`max-xs:hidden`}>Отправить</span>
        <ICONS.send className={`hidden max-xs:block`} />
      </button>
    </form>
  )
})
FormChat.displayName = "FormChat";
export default FormChat;