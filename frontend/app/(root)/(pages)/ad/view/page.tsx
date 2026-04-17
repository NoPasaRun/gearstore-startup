import {API_ROUTES as a_router} from "@/constants";
import {FilterProduct} from "@/models/product/scheme";
import Products from "@/components/products/base";
import AdList from "./list/base";


export default ({searchParams}: {searchParams: Promise<FilterProduct>}) => {
  return <Products searchParams={searchParams} List={AdList} url={a_router.list.my.product} />
}