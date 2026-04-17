'use client'
import {useFetch} from "@/lib/hooks/api";
import {allowed, ChatFilter} from "@/models/chat/scheme";
import {API_ROUTES as a_router} from "@/constants";
import {JSX, useEffect, useRef} from "react";
import useQueryParams from "@/lib/hooks/query";
import {GetMessage} from "@/models/chat/message/scheme";

const Audio = ({ src }: { src: string }) => (
  <audio src={src} controls className={`max-w-full`} />
);

const Video = ({ src }: { src: string }) => (
  <video src={src} controls className={`max-w-full rounded-[15px]`} />
);

const Image = ({ src }: { src: string }) => (
  <img src={src} alt="картинка.png" className={`h-[150px] max-w-full rounded-[15px]`} />
)

export default function MessageList() {

  const [filters] = useQueryParams<ChatFilter>()
  const {data: messages} = useFetch<GetMessage[]>(
    a_router.list.message(filters.chat_id), {product_id: filters.product_id}
  )
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const Documents = {
    'audio': (src) => <Audio src={src} />,
    'video': (src) => <Video src={src} />,
    'image': (src) => <Image src={src} />
  } as Record<allowed, (src: string) => JSX.Element>

  const proceedCreatedAt = () => (
    (messages || []).map(message => [
      message,
      new Date(Date.parse(message.created_at))
    ] as const)
  )

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const mine = (message: GetMessage) => filters.profile_id === message.send_id

  return (
    <div className={`relative flex-1 overflow-y-auto pt-[50px] px-[25px] max-xs:px-[15px] max-xs:pt-[30px]`}>
      <ul className={'absolute flex flex-col pb-[25px] gap-[25px] w-[calc(100%-50px)]'}>
        {
          proceedCreatedAt().map(([message, created_at], index) => (
            <li key={index}
                className={`relative flex rounded-[15px] p-[15px] ${mine(message) ? 'bg-grey text-black' : 'bg-dark-grey text-white ml-auto'} w-[80%] break-all`}>
              <div className={`flex flex-col`}>
                <span className={`text-inherit`}>{message.text}</span>
                <ul className={`flex flex-col gap-[10px]`}>
                  {
                    message.attachments.map((attachment, aIndex) => (
                      <li key={aIndex}>
                        <>{Documents[attachment.type](attachment.document)}</>
                      </li>
                    ))
                  }
                </ul>
              </div>
              <div className={`absolute bottom-[0] right-[2%] flex-center gap-[5px]`}>
                <span className={`text-[0.8rem]`}>
                  {created_at.getHours()}:{created_at.getMinutes()}
                </span>
                {message.isLoading ? (
                  <span
                    className={`relative circle w-[12px] border-2 ${mine(message) ? 'border-black' : 'border-white'} animate-loading`}>
                    <span
                      className={`absolute ${mine(message) ? 'bg-grey' : 'bg-dark-grey'} size-[6px] top-[-3px] right-[-3px]`}></span>
                  </span>
                ) : (
                  <span className={`text-inherit`}>✔</span>
                )}
              </div>
            </li>
          ))
        }
        <div ref={messagesEndRef}/>
      </ul>
    </div>
  )
}