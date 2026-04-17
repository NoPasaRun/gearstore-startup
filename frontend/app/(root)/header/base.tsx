import Link from "next/link";
import {ICONS} from "@/constants";
import {cookies} from "next/headers";
import Menu from './menu/base'
import {getProfileId} from "@/lib/functions/server";

export default async function Header() {
  const profileId = await getProfileId()

  return (
      <header className='flex justify-between items-center w-full py-[40px] z-high'>
          <div className="relative aspect-[1.5636] w-[86px]">
              <Link href="/" className='w-full h-full inline-block'>
                  <ICONS.logo />
              </Link>
          </div>
          <div className="h-fit">
            <Menu profileId={profileId} />
          </div>
      </header>
  )
}