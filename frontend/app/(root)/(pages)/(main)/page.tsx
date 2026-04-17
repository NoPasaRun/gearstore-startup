import Banner from "./banner/base";
import Link from "next/link";
import styles from './page.module.css'
import {MAIN_ROUTES as routes} from "@/constants";
import { getProfileId } from "@/lib/functions/server";

export default async function Main() {

    const profileId = await getProfileId()
    const isAuth = Boolean(profileId)

    return (
        <div className="flex flex-col pb-[50px]">
            <div className="flex flex-wrap mb-[100px] justify-center gap-[50px]">
                <section className={`flex justify-center`}>
                    <div className={`flex flex-col ${styles.hero_heading}`}>
                        <div className={`${styles.hero_heading__block}`}>
                            <span className={`${styles.hero_heading__item}`}>С вероятностью</span>
                        </div>
                        <div className={`${styles.hero_heading__block}`}>
                            <span className={`${styles.hero_heading__item}`}>96% продаем</span>
                        </div>
                        <div className={`flex items-center flex-wrap gap-[50px] ${styles.hero_heading__link}`}>
                            <span className={`${styles.hero_heading__item}`}>деталь</span>
                            <Link href={routes.signUp} className={`${styles.group} inline-flex items-stretch translate-y-[0.5rem]`}>
                                <span className={`btn-primary bg-black text-white mr-[10px]`}>
                                    Зарегистрироваться
                                </span>
                                <span className={`duration-200 border-4 flex-center circle xxs:min-w-[49px] min-w-[41.2]`}>
                                    <span className={`arrow rotate-45`}></span>
                                </span>
                            </Link>
                        </div>
                    </div>
                </section>
                <Banner/>
            </div>
            <div className={`flex gap-[160px] justify-between flex-wrap ${styles.hero__info}`}>
                <div className={`flex gap-[50px] min-w-fit justify-center flex-wrap mx-auto ${styles.card__container}`}>
                    <Link className={`bg-orange ${styles.card} group`} href={isAuth ? routes.createAd : routes.signIn}>
                        <div className="flex justify-between items-center">
                            <span className={`after:content-[url(/icons/car.svg)] ${styles.card_icon}`}></span>
                            <span className={`text-[1.5rem] min-w-max ${styles.card__top_text}`}>Продавать запчасти<br/>легко</span>
                        </div>
                        <div className="flex items-end">
                            <h2 className={`${styles.card_title} mr-[10%]`}>Разместить<br />объявление</h2>
                            <span className="after:content-[url(/icons/arrow.svg)] scale-[300%] group-hover:translate-y-[-10px] duration-200"></span>
                        </div>
                    </Link>
                    <Link className={`bg-grey ${styles.card} group`} href={routes.shop}>
                        <div className="flex justify-between items-center">
                            <span className={`after:content-[url(/icons/wrench.svg)] ${styles.card_icon}`}></span>
                            <span className="border-2 rounded-[30px] py-[15px] px-[35px] max-h-fit group-hover:translate-y-[-10px] duration-200">Перейти</span>
                        </div>
                        <div>
                            <h2 className={styles.card_title}>Купить деталь</h2>
                            <span className="text-[1.2rem]">Выбери нужную деталь</span>
                        </div>
                    </Link>
                </div>
                <div className="flex flex-1 mx-auto justify-end min-w-[40%]">
                    <p className={`text-[1.2rem]/[2rem] ${styles.hero__description}`}>
                        <b>ГирСтор</b> - Универсальная платформа для продажи и покупки запчастей для автомобилей.
                        Частные лица и компании могут бесплатно размещать объявления, продавать новые и б/у
                        автозапчасти,
                        а покупатели — легко находить нужные детали по марке, модели или категории.
                        Удобный поиск, прозрачные сделки и простая публикация объявлений делают ГирСтор
                        надёжным помощником для автолюбителей и профессионалов.
                    </p>
                </div>
            </div>
        </div>
    )
}