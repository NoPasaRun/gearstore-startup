'use client'
import Link from "next/link";
import {usePathname} from "next/navigation";
import styles from './base.module.css'
import {MAIN_ROUTES as routes} from '@/constants'

export default function Footer() {
    const pathname = usePathname();

    if (pathname.includes("sign") || pathname.includes("room")) return <></>;
    return (
        <footer className="py-[35px] flex justify-center text-dark-grey font-[400]">
            <nav className="flex flex-col max-w-full">
                <ul className={`${styles.nav__list}`}>
                    <li className={`${styles.footer_nav__item}`}>
                        <Link href={routes.signUp} className={`${styles.footer_nav__link}`}>Зарегистрироваться</Link>
                    </li>
                    <li className={`${styles.footer_nav__item}`}>
                        <Link href={routes.signIn} className={`${styles.footer_nav__link}`}>Войти</Link>
                    </li>
                    <li className={`${styles.footer_nav__item}`}>
                        <Link href={routes.shop} className={`${styles.footer_nav__link}`}>Купить деталь</Link>
                    </li>
                    <li className={`${styles.footer_nav__item}`}>
                        <Link href={routes.license} className={`${styles.footer_nav__link}`}>Юридическая информация</Link>
                    </li>
                </ul>
                <div className="flex flex-col items-center font-bold text-[0.8rem]">
                    <span className="text-center">ООО «ГИР СТОР», 601443, Владимирская область, г. Вязники, ул. Ленина, д. 46</span>
                    <Link href="mailto:support@gearstore.site" className="main-link">support@gearstore.site</Link>
                </div>
            </nav>
        </footer>
    )
}