'use client'
import Select from "@/components/simple/select/base";
import {forwardRef, useImperativeHandle, useRef, useState} from "react";
import {SelectRef} from "@/lib/types/props";
import utils from "@/lib/functions/object";
import {ObjectNode} from "@/lib/types/data";
import {useFetch} from "@/lib/hooks/api";
import {API_ROUTES as router} from "@/constants";
import {SearchProps} from "@/components/complex/form/search/base";
import useQueryParams from "@/lib/hooks/query";
import {FilterProduct} from "@/models/product/scheme";


export interface FilterRef {
  onClose: () => void
  refs: {
    brand: SelectRef | null,
    model: SelectRef | null,
    gen: SelectRef | null,
    detailType: SelectRef | null,
  };
}


const Filter = forwardRef<FilterRef, SearchProps>((props, ref) => {
    const {callback, onClose} = {...props};
    const [show, setShow] = useState(true);
    const selectBrand = useRef<SelectRef>(null);
    const selectModel = useRef<SelectRef>(null);
    const selectGen = useRef<SelectRef>(null);
    const selectDetailTYpe = useRef<SelectRef>(null);
    const [filters] = useQueryParams<Partial<FilterProduct>>()

    const {data: brands} = useFetch<ObjectNode[]>(router.list.brand, undefined, {
        staleTime: 3600000 * 24
    })
    const {data: types} = useFetch<ObjectNode[]>(router.list.type, undefined, {
        staleTime: 3600000 * 24
    })
    const {data: models} = useFetch<ObjectNode[]>(
        router.list.model(filters.car_brand_id), undefined,
      { enabled: filters.car_brand_id !== undefined }
    )
    const {data: gens} = useFetch<ObjectNode[]>(
        router.list.gen(filters.car_model_id), undefined,
      {enabled: filters.car_model_id !== undefined}
    )

    useImperativeHandle(ref, () => (
        {
            onClose: () => setShow(false),
            refs: {
                brand: selectBrand.current,
                model: selectModel.current,
                gen: selectGen.current,
                detailType: selectDetailTYpe.current
            }
        }
    ));

    return (
        <div className="relative">
            <div
                className={`btn-primary flex justify-between items-center ${show && 'mb-[20px]'}`}
                onClick={() => {setShow(!show);onClose?.()}}>
                <span className={`font-[500]`}>Тип детали и авто</span>
                <span className={`arrow w-[12px] ${show ? 'rotate-135' : 'rotate-315 translate-y-[25%]'}`}></span>
            </div>
            <div className={`${!show && 'scale-y-0 h-[0]'} duration-100 origin-top flex flex-col gap-[10px]`}>
                 <Select
                    ref={selectBrand}
                    name={"car_brand_id"}
                    title={"Марка"}
                    placeholder={"Ввести марку авто"}
                    input={{name: 'car_brand_id'}}
                    variants={utils.asTreeArray(brands || [])}
                    callback={(name, value) => {
                        callback?.(name, value)
                        callback?.("car_model_id", undefined)
                        callback?.("car_gen_id", undefined)
                    }}
                    initial={filters.car_brand_id}
                />
                <Select
                    ref={selectModel}
                    name={"car_model_id"}
                    title={"Модель"}
                    placeholder={"Ввести модель авто"}
                    variants={utils.asTreeArray(models || [])}
                    input={{name: 'car_model_id'}}
                    callback={(name, value) => {
                        callback?.(name, value)
                        callback?.("car_gen_id", undefined)
                    }}
                    initial={filters.car_model_id}
                />
                <Select
                    ref={selectGen}
                    name={"car_gen_id"}
                    title={"Поколение"}
                    variants={utils.asTreeArray(gens || [])}
                    placeholder={"Ввести поколение авто"}
                    input={{name: 'car_gen_id'}}
                    callback={callback}
                    initial={filters.car_gen_id}
                />
                <Select
                    ref={selectDetailTYpe}
                    name={"detail_type_id"}
                    title={"Тип детали"}
                    placeholder={"Ввести тип детали"}
                    input={{name: 'detail_type_id'}}
                    variants={utils.asTreeArray(types || [], "sub_types")}
                    allowParentSelection={true}
                    callback={callback}
                    initial={filters.detail_type_id}
                />
            </div>
        </div>
    )
})
Filter.displayName = "Filter"
export default Filter;