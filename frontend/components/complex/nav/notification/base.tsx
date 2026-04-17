'use client'
import Nav from "@/components/complex/nav/base";
import {ICONS} from "@/constants";
import {useFetch} from "@/lib/hooks/api";
import {API_ROUTES as a_router} from "@/constants";
import {GetNotification} from "@/models/notification/scheme";
import {useWebsocket} from "@/lib/hooks/ws";
import {useQueryClient} from "@tanstack/react-query";
import {setQueryData} from "@/lib/functions/client";
import NotificationItem from "./item/base";

export default function NotificationNav() {

  const client = useQueryClient()
  const {data: notifications} = useFetch<GetNotification[]>(
    a_router.list.notification
  )

  useWebsocket<GetNotification>(
    a_router.ws.notify,
    {
      onSuccess: res => {
        setQueryData(
          client,
          [a_router.list.notification, undefined],
          res.data, "push"
        );
      }
    }
  )

  return (
    <div className={`relative`}>
      {
        notifications?.length ? (
          <span className={`z-high circle flex-center bg-orange text-white absolute w-[24px] top-[-6px] right-[-6px]`}>
            {notifications.length}
          </span>
        ) : <></>
      }
      <Nav
        icon={
          <ICONS.bell className={'duration-200 stroke-black group-hover:stroke-white mb-[-6px]'}/>
        }>
        {
          notifications?.length ? (
            notifications.map((notification, key) => (
              <NotificationItem notification={notification} key={key} />
            ))
          ) : ([
            <span key={null}>Нет сообщений</span>
          ])
        }
      </Nav>
    </div>
  )
}