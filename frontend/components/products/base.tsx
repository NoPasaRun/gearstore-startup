import FormSearch from "@/components/complex/form/search/base";
import {serverFetch} from "@/lib/functions/server";
import {PRODUCTS_PER_PAGE} from "@/constants";
import {FilterProduct, DataProduct} from "@/models/product/scheme";
import {HydrationBoundary} from "@tanstack/react-query";
import {dehydrate} from "@tanstack/query-core";
import {QueryParamsProvider} from "@/lib/hooks/query";
import ProductsList from "./list/base";
import Anchor from './anchor/base'
import utils from "@/lib/functions/object";
import {ReactNode} from "react";


const Products = async ({searchParams, url, List = ProductsList}: {
  searchParams: Promise<FilterProduct>,
  List?: () => ReactNode,
  url: string
}) => {

    const urlParams = await searchParams;
    const filters = utils.asQueryModel<FilterProduct>({
      page: Number(urlParams.page) || 1, count: PRODUCTS_PER_PAGE, ...urlParams
    });

    const queryClient = await serverFetch<DataProduct>(
        url, filters
    );

    return (
        <div className={`flex gap-[50px] relative flex-col s:flex-row flex-grow-1`}>
            <HydrationBoundary state={dehydrate(queryClient)}>
              <QueryParamsProvider filters={filters}>
                <FormSearch />
                <List />
                <Anchor />
              </QueryParamsProvider>
            </HydrationBoundary>
        </div>
    )
}
export default Products;