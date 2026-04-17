'use client'
import Card from "@/components/products/card/base";
import Buttons from "./buttons/base";
import Navigation from "@/components/products/navigation/base";
import {
  API_ROUTES as api_router,
  MAIN_ROUTES as m_router,
  PRODUCTS_PER_PAGE
} from "@/constants";
import Link from "next/link";
import {useFetch} from "@/lib/hooks/api";
import {DataProduct, FilterProduct} from "@/models/product/scheme";
import useQueryParams from "@/lib/hooks/query";

export default function AdList() {

  const [filters] = useQueryParams<Partial<FilterProduct>>()
  const { data } = useFetch<DataProduct>(
    api_router.list.my.product, filters, {staleTime: 5 * 60 * 1000}
  );
  const {count, products} = data ?? {
    products: Array.from({length: filters.count || PRODUCTS_PER_PAGE}),
    count: filters.count || PRODUCTS_PER_PAGE,
  }

  return (
      products.length > 0 ? (
          <div className="flex flex-col gap-[20px] pb-[50px] w-full">
              <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-[50px]">
                  {
                      products.map((product, index) => (
                          <Card
                            children={<Buttons product={product} />}
                            product={product}
                            key={index}
                            isContainer={true}
                            breakpoint={'xs'}
                            minWidth={250}
                          />
                      ))
                  }
              </div>
              <Navigation totalPages={Math.ceil(count / PRODUCTS_PER_PAGE)} />
          </div>
      ) : (
        <div className="w-full flex items-center flex-col">
            <h1 className="mx-auto">Объявления не найдены</h1>
            <Link href={m_router.createAd} className="btn-primary">Создать новое</Link>
        </div>
      )
  )
}