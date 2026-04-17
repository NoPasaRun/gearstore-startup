import Link from "next/link";
import {API_ROUTES as a_router, ICONS, MAIN_ROUTES as m_router} from "@/constants";
import Nav from "@/components/complex/nav/base";
import ModalProfile from "@/components/complex/modal/profile/base";
import {useRef} from "react";
import {ModalRef} from "@/components/complex/modal/base";
import {usePrefetch} from "@/lib/hooks/api";
import {GetProfile} from "@/models/profile/scheme";
import {ObjectNode} from "@/lib/types/data";

export default function ProfileNav({profileId}: {profileId: number}) {

  const modalRef = useRef<ModalRef>(null)
  const { start: startGetProfile } = usePrefetch<GetProfile>(a_router.get.profile)
  const { start: startGetLocations } = usePrefetch<ObjectNode[]>(a_router.list.location)

  return (
    <>
      <Nav icon={
        <ICONS.user className={'duration-200 stroke-black group-hover:stroke-white mb-[-6px]'}/>
      }>
        <span
          onClick={async () => {
            window.dispatchEvent(new CustomEvent('unauthorized'));
          }}>
          Выйти
        </span>
        <Link href={m_router.chat(profileId)}>Мои чаты</Link>
        <Link href={m_router.viewAd}>Мои объявления</Link>
        <span
          onMouseOver={() => {
            startGetLocations()
            startGetProfile()
          }}
          onClick={() => {
            modalRef.current?.open(
              '', undefined, 'Обновление данных профиля'
            )
          }}>
          Мой профиль
        </span>
      </Nav>
      <ModalProfile ref={modalRef}/>
    </>
  )
}