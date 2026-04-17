'use client'
import Link from "next/link";
import styles from "../page.module.css";
import { MAIN_ROUTES as routes } from "@/constants";
import { useRef } from "react";
import { ModalRef } from "@/components/complex/modal/base";
import ModalAlertRedirect from "@/components/complex/modal/alertRedirect/base";

export default function CreateAd() {
    const modalRef = useRef<ModalRef>(null)

    return (
        <div
            onClick={() => modalRef.current?.open(
                '', undefined, 'Пройдите регистрацию'
            )}
            className={`bg-grey ${styles.card} group`}
        >
            <div className="flex justify-between items-center">
                <span className={`after:content-[url(/icons/car.svg)] ${styles.card_icon}`}></span>
                <span className={`text-[1.5rem] min-w-max ${styles.card__top_text}`}>Продавать запчасти<br />легко</span>
            </div>
            <div className="flex items-end">
                <h2 className={`${styles.card_title} mr-[10%]`}>Разместить<br />объявление</h2>
                <span className="after:content-[url(/icons/arrow.svg)] scale-[300%] group-hover:translate-y-[-10px] duration-200"></span>
            </div>
            <ModalAlertRedirect ref={modalRef} />
        </div>
    )
}