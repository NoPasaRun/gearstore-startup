'use client'

import {GetNotification} from "@/models/notification/scheme";
import Link from "next/link";
import {useDelete} from "@/lib/hooks/api";
import {API_ROUTES as a_router, ICONS} from "@/constants";

export default function NotificationItem({notification}: {notification: GetNotification}) {

  const deleteNotification = useDelete<GetNotification[], {}, undefined>(
    a_router.delete.notification(notification.id),
    [a_router.list.notification, undefined],
    undefined, (old) => (
      (old || []).filter(n => n.id !== notification.id)
    )
  )

  return (
    <Link
      href={notification.url}>
      <div className={`flex justify-between items-center gap-[10px]`}>
        <span>{notification.text}</span>
        <span
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            deleteNotification.mutate({})
          }}
          className="flex-center circle duration-200 group hover:bg-orange w-[24px] bg-grey cursor-pointer">
          <ICONS.cross className={`group w-[24px] h-[24px]`}/>
        </span>
      </div>
    </Link>
  )
}