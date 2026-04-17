'use client'
import Input from "@/components/simple/input/base";
import {forwardRef, useImperativeHandle, useRef, useState} from "react";
import {CheckboxRef, InputRef, SelectRef} from "@/lib/types/props";
import Select from "@/components/simple/select/base";
import Checkbox from "@/components/simple/checkbox/base";
import utils from "@/lib/functions/object";
import {SORTINGS, API_ROUTES as router} from "@/constants";
import {ObjectNode} from "@/lib/types/data";
import {useFetch} from "@/lib/hooks/api";
import {SearchProps} from "@/components/complex/form/search/base";
import useQueryParams from "@/lib/hooks/query";
import {FilterProduct} from "@/models/product/scheme";

export interface SortingRef {
  onClose: () => void
  refs: {
    minPrice: InputRef | null,
    maxPrice: InputRef | null,
    condition: CheckboxRef | null,
    orderBy: SelectRef | null,
    city: SelectRef | null
  }
}

const Sorting = forwardRef<SortingRef, SearchProps>((props, ref) =>  {

    const {onClose, callback} = {...props};
    const {data: regions} = useFetch<ObjectNode[]>(router.list.location, undefined, {
        staleTime: 3600000 * 24
    })

    const [show, setShow] = useState(false);
    const minPriceRef = useRef<InputRef>(null);
    const maxPriceRef = useRef<InputRef>(null);
    const cityRef = useRef<SelectRef>(null);
    const conditionRef = useRef<CheckboxRef>(null);
    const orderRef = useRef<SelectRef>(null);

    const [filters] = useQueryParams<Partial<FilterProduct>>()

    useImperativeHandle(ref, () => (
        {
            onClose: () => setShow(false),
            refs: {
                minPrice: minPriceRef.current,
                maxPrice: maxPriceRef.current,
                city: cityRef.current,
                condition: conditionRef.current,
                orderBy: orderRef.current
            }
        }
    ));

    return (
        <div>
            <div
                className={`btn-primary flex justify-between items-center ${show && 'mb-[20px]'}`}
                onClick={() => {setShow(!show);onClose?.()}}>
                <span className={`font-[500]`}>Прочие фильтры</span>
                <span className={`arrow w-[12px] ${show ? 'rotate-135' : 'rotate-315 translate-y-[25%]'}`}></span>
            </div>
            <div className={`${!show && 'scale-y-0 h-[0]'} duration-100 origin-top flex flex-col gap-[10px]`}>
                <Select
                    ref={orderRef}
                    name={'order_by'}
                    title={'Порядок'}
                    variants={SORTINGS}
                    callback={callback}
                    initial={filters.order_by}
                />
                <Select
                    ref={cityRef}
                    maxHeight={200}
                    name={'city_id'}
                    placeholder={'Ввести город'}
                    title={'Город'}
                    input={{name: 'city_id'}}
                    variants={utils.asTreeArray(regions || [], "cities")}
                    callback={callback}
                    initial={filters.city_id}
                />
                <div className="flex gap-[10px]">
                    <Input
                        classNameContainer={"w-[calc(50%-5px)]"}
                        regex={[
                          {pattern: '^(10{9}|\\d{0,9})$', error: "от 0 до 10 000 000"}
                        ]}
                        debounceTime={300}
                        ref={minPriceRef}
                        name="min_price"
                        placeholder="Цена от"
                        iconBefore={null}
                        type={'number'}
                        callback={(name, value) => {
                            const isValid = minPriceRef.current?.isValid
                            isValid && callback?.(name, value && Number(value))
                        }}
                        initial={filters.min_price?.toString()}
                    />
                    <Input
                        classNameContainer={"w-[calc(50%-5px)]"}
                        ref={maxPriceRef}
                        regex={[
                          {pattern: '^(10{9}|\\d{0,9})$', error: "от 0 до 10 000 000"}
                        ]}
                        debounceTime={300}
                        name="max_price"
                        placeholder="Цена до"
                        type={'number'}
                        iconBefore={null}
                        callback={(name, value) => {
                            const isValid = maxPriceRef.current?.isValid
                            isValid && callback?.(name, value && Number(value));
                        }}
                        initial={filters.max_price?.toString()}
                    />
                </div>
                <Checkbox
                    ref={conditionRef}
                    variants={utils.enumerate(['Б/У', 'Новое'])}
                    callback={callback}
                    name={'condition'}
                    initial={filters.condition}
                />
            </div>
        </div>
    )
})
Sorting.displayName = "Sorting";
export default Sorting;
