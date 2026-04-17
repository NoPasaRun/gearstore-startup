'use client'
import Link from "next/link";
import {usePathname} from "next/navigation";
import ProfileNav from "@/components/complex/nav/profile/base";
import NotificationNav from "@/components/complex/nav/notification/base";
import {ICONS} from "@/constants";


export default function Menu({profileId}: {profileId: number | null}) {
  const pathname = usePathname();

  return profileId !== null ? (
    <div className="flex gap-[10px]">
      <span className={`bg-grey circle p-[10px] group hover:bg-orange duration-200 cursor-pointer`}>
        <ICONS.flat_car className={'duration-200 mb-[-6px]'}/>
      </span>
      <NotificationNav />
      <ProfileNav profileId={profileId} />
    </div>
  ) : (
    <Link className='btn-primary' href={pathname === '/' ? '/sign-in' : '/'}>
      {pathname === '/' ? 'Войти' : 'На главную'}
    </Link>
  )
}