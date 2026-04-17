import Products from '@/components/products/base'
import {FilterProduct} from "@/models/product/scheme";
import {API_ROUTES as a_router} from "@/constants";

export default ({searchParams}: {searchParams: Promise<FilterProduct>}) => {
  return <Products searchParams={searchParams} url={a_router.list.product} />
};