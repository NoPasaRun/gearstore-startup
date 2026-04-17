'use client'
import {FilterProduct, ListProduct} from "@/models/product/scheme";
import {API_ROUTES as api_router, PRODUCTS_PER_PAGE} from "@/constants";
import Card from "@/components/products/card/base";
import Navigation from "@/components/products/navigation/base";
import useQueryParams from "@/lib/hooks/query";
import {useFetch} from "@/lib/hooks/api";

const ProductsList = () => {
  const [filters] = useQueryParams<Partial<FilterProduct>>()
  const { data } = useFetch<{ products: ListProduct[]; count: number }>(
    api_router.list.product, filters, {staleTime: 5 * 60 * 1000}
  );
  const total = filters.count || PRODUCTS_PER_PAGE;
  const {count, products} = data ?? {
    products: Array.from({length: total}),
    count: total,
  }

  return (
    products.length > 0 ? (
        <div className="flex gap-[10px] grow s:ml-[40px] ">
          <div className="flex flex-col gap-[20px] pb-[50px] w-full">
              <div className="grid grid-cols-2 xs:grid-cols-3 s:grid-cols-2 m:grid-cols-3 l:grid-cols-4 xs:[26px] gap-[18px]">
                  {
                      products.map((product, index) => (
                          <Card
                            product={product}
                            key={index}
                            minWidth={140}
                            isContainer={true}
                          />
                      ))
                  }
              </div>
              <Navigation totalPages={Math.ceil(count / total)} />
          </div>
        </div>
      ) : <h1 className="w-full text-center">Детали не найдены</h1>
  )
}
export default ProductsList;