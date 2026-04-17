import {
  API_ROUTES as api_router,
  DEFAULT_PRODUCT_IMAGE,
  MAIN_ROUTES as m_router
} from "@/constants";
import {serverFetch} from "@/lib/functions/server";
import {GetProduct} from "@/models/product/scheme";
import Link from "next/link";
import Slider from "./slider/base";
import Swiper from "./swiper/base";
import Buttons from "./buttons/base";


export default async function ProductPage({params}: {params: Promise<{slug: string}>}) {

  const {slug} = await params;
  const id = Number(slug.split('-').pop())

  const queryClient = await serverFetch<GetProduct>(api_router.get.product(id))
  const product = queryClient.getQueryData<GetProduct>(
    [api_router.get.product(id), undefined]
  )

  const dataStyle = "w-max py-[3px] px-[7px] text-black bg-grey rounded-[5px]"

  return product ? (
      <div className="flex flex-col gap-[50px] max-w-full">
          <ul className="flex text-[1.2rem] gap-[10px]">
              <li className="hover:text-orange duration-200">
                  <Link href={'/'}>Главная</Link>
              </li>
              <span>/</span>
              <li className="hover:text-orange duration-200">
                  <Link href={m_router.shop}>Каталог</Link>
              </li>
              <span>/</span>
              <li className="text-orange font-[500]">{product.title}</li>
          </ul>
          <section className="flex gap-[50px] min-h-[400px] flex-wrap">
            <Slider images={product.images.length > 0 ? product.images : [DEFAULT_PRODUCT_IMAGE]} />
            <div className={`flex flex-1 max-m:min-w-full flex-col justify-around max-m:gap-[20px]`}>
              <h1>{product.title}</h1>
              <div className="flex justify-between">
                <span>Цена: {product.price} руб.</span>
                <span>Продавец: {product.profile.name}</span>
              </div>
              <div className="flex justify-between flex-wrap">
                <Buttons product={product} />
                {product.profile.phone && <span className="min-w-max">{
                  [
                    "+7(___) ___-__-__",
                    ...Array.from(product.profile.phone)
                  ].reduce((prev, next) => (
                    prev.replace("_", next)
                  ))
                }</span>}
              </div>
              <div className="flex flex-col gap-[10px]">
                <strong className="font-[500] text-[1.4rem]">Характеристики</strong>
                <div className="flex gap-[10px] flex-wrap">
                  <span className={dataStyle}>Состояние детали: {product.condition ? 'Новое' : 'Старое'}</span>
                  <span className={dataStyle}>Город: {product.profile.city.name}</span>
                  <span className={dataStyle}>Адрес: {product.address}</span>
                  <span className={dataStyle}>Марка авто: {product.car_gen.car_model.car_brand.name}</span>
                  <span className={dataStyle}>Модель авто: {product.car_gen.car_model.name}</span>
                  <span className={dataStyle}>Поколение авто: {product.car_gen.name}</span>
                  <span className={dataStyle}>Тип детали: {product.detail_type.name}</span>
                </div>
              </div>
            </div>
          </section>
          <section className="flex flex-col gap-[10px]">
            <strong className="font-[500] text-[1.4rem]">Описание</strong>
            <p>{product.description}</p>
          </section>
          <Swiper />
      </div>
  ) : <h1>Продукт не найден</h1>
}