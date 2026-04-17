import Link from "next/link";
import {LEGAL_ROUTES as routes} from "@/constants";

export default function  License() {
    const itemStyle = "hover:opacity-70 duration-200 text-[1.1rem]";

    return (
        <div>
            <h1 className="mb-[50px] text-[2rem]">Юридическая информация</h1>
            <ul className="flex flex-col gap-[10px] text-orange">
                <li className={itemStyle}><Link href={routes.mailing}>Согласие на получение рекламной и информационной рассылки</Link></li>
                <li className={itemStyle}><Link href={routes.policy}>Политика обработки и конфиденциальности персональных данных</Link></li>
                <li className={itemStyle}><Link href={routes.buyers_rules}>Правила для покупателей</Link></li>
                <li className={itemStyle}><Link href={routes.sellers_rules}>Правила размещения объявлений</Link></li>
                <li className={itemStyle}><Link href={routes.personal}>Согласие на обработку персональных данных</Link></li>
                <li className={itemStyle}><Link href={routes.license}>Лицензионное соглашение</Link></li>
            </ul>
        </div>
    )
}