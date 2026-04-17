'use client';

import { Swiper as ISwiper, SwiperSlide } from 'swiper/react';
import { Pagination, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

import { API_ROUTES as router, PRODUCTS_PER_PAGE } from "@/constants";
import { useFetch } from "@/lib/hooks/api";
import {DataProduct} from "@/models/product/scheme";
import Card from "@/components/products/card/base";

export default function Swiper() {
  const { data: data } = useFetch<DataProduct>(
    router.list.product,
    { count: PRODUCTS_PER_PAGE }
  );
  const {count, products} = data ?? {
    products: Array.from({length: PRODUCTS_PER_PAGE}),
    count: PRODUCTS_PER_PAGE,
  }

  return (
    <ISwiper
      modules={[Pagination, Autoplay]}
      spaceBetween={30}
      slidesPerView={1}
      breakpoints={{
        640: { slidesPerView: 2 },
        960: { slidesPerView: 3 },
        1280: { slidesPerView: 4 },
        1600: {slidesPerView: 5}
      }}
      pagination={{ clickable: true }}
      loop={products.length > 4}
      autoplay={{ delay: 4000, disableOnInteraction: true }}
      className="!pb-[40px] w-full"
    >
      {products.map((product, index) => (
        <SwiperSlide key={index} className="min-h-[400px] !flex justify-center">
            <Card product={product} minWidth={250} />
        </SwiperSlide>
      ))}
    </ISwiper>
  );
}