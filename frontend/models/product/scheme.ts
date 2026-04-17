import {CarGen} from "@/models/car/scheme";
import {GetRemoteProfile} from "@/models/profile/scheme";

export interface ListProduct {
    id: number
    condition: number
    description: string
    images: string[]
    price: number
    title: string
    slug: string
    created_at: string
}

export interface GetProduct extends ListProduct {
    car_gen: CarGen
    address: string
    detail_type: DetailType
    oem_number: string
    profile: GetRemoteProfile
}

export interface SaveProduct extends Omit<ListProduct, 'id' | 'slug'> {
    car_gen_id: number;
    address: string
    detail_type_id: number
    oem_number: string
}

export interface FilterProduct {
    use_garage?: boolean
    car_brand_id?: number
    car_model_id?: number
    car_gen_id?: number
    detail_type_id?: number
    city_id?: number
    min_price?: number
    max_price?: number
    condition?: number
    count?: number
    page?: number
    order_by?: number
    oem_number?: string
    profile_id?: number
}

export type DataProduct = { products: ListProduct[]; count: number };