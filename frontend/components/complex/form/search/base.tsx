'use client'
import Input from "@/components/simple/input/base";
import Filter, {FilterRef} from "./filter/base";
import Sorting, {SortingRef} from "./sorting/base";
import {FormEvent, useEffect, useRef, useState} from "react";
import {base, UndefinedBoolean} from "@/lib/types/data";
import useQueryParams from "@/lib/hooks/query";
import {DataProduct, FilterProduct} from "@/models/product/scheme";
import {CallbackProp, InputRef} from "@/lib/types/props";
import {useFetch} from "@/lib/hooks/api";
import {API_ROUTES as api_router} from "@/constants";
import {ICONS} from "@/constants";
import styles from './base.module.css'


export interface SearchProps extends CallbackProp<base> {
  onClose?: () => void;
}


export default function FormSearch() {

    const labelStyle = "group flex mr-[0.5rem] min-w-[20px] aspect-square";

    const [filters, setFilters] = useQueryParams<Partial<FilterProduct>>()
    const {isLoading} = useFetch<DataProduct>(
      api_router.list.product, filters, {enabled: false}
    )
    const [visibility, setVisibility] = useState(
      styles.hide
    )

    const filterRef = useRef<FilterRef>(null);
    const sortingRef = useRef<SortingRef>(null);
    const oemNumberRef = useRef<InputRef>(null);
    const useGarageRef = useRef<HTMLInputElement>(null);

    const [closeFilter, setCloseFilter] = useState<() => void>();
    const [closeSorting, setCloseSorting] = useState<() => void>();

    useEffect(() => {
        if (filterRef.current === null) return;
        setCloseFilter(() => filterRef.current?.onClose);
    }, [filterRef])

    useEffect(() => {
        if (sortingRef.current === null) return;
        setCloseSorting(() => sortingRef.current?.onClose);
    }, [sortingRef])


    function clear(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (filterRef.current === null) return;
        if (sortingRef.current === null) return;
        const resetFields: { [key: string]: undefined } = {};
        [filterRef.current, sortingRef.current].map((form) => {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            Object.entries(form.refs).forEach(([_, field]) => {
                if (field === null) return;
                resetFields[field.name] = undefined;
                field.reset()
            })
        })
        oemNumberRef.current?.reset();
        if (useGarageRef.current) useGarageRef.current.checked = false;
        setFilters({...resetFields, page: 1, use_garage: undefined, oem_number: undefined});
    }

    const update = (field: string, value?: base) => {
        setFilters({[field]: value, page: 1});
    }

    return (
      <div className="relative">
          {
              <h3 onClick={() => setVisibility(styles.open)}
                  className={`text-center min-w-full text-[1.2rem] cursor-pointer flex-center ${styles.default} ${visibility === styles.open ? styles.hide : styles.open}`}>
                  <span>Открыть фильтры</span>
                  <ICONS.filter/>
              </h3>
          }
          <div className={`fixed! top-[0] left-[0] duration-200 w-full h-full z-low bg-crystal ${styles.default} ${visibility}`}></div>
          <form
            onSubmit={clear}
            className={`flex gap-[20px] flex-col duration-200 z-low max-w-[300px] ${styles.form} ${visibility}`}>
            <div
              onClick={() => setVisibility(styles.hide)}
              className={`flex-center bg-grey rounded-[5px] aspect-square ml-auto cursor-pointer duration-200 group hover:bg-orange mb-[10px] ${styles.default} ${visibility}`}>
                <ICONS.cross />
            </div>
              <div className={`flex items-center`}>
                <label htmlFor="use_garage" className={labelStyle}>
                  <input
                      ref={useGarageRef}
                      type="checkbox"
                      id="use_garage"
                      name="use_garage"
                      className="group w-[0] h-[0]"
                      checked={(new UndefinedBoolean(filters.use_garage)).value}
                      onChange={(e) => {
                          update("use_garage", Number(e.target.checked));
                      }}
                  />
                  <span className="checkbox"></span>
                </label>
                <label htmlFor="use_garage" className="text-center text-[0.9rem]">Включить в выборку машины из гаража</label>
              </div>
              <Input
                ref={oemNumberRef}
                name={"oem_number"}
                placeholder={"Ввести номер детали"}
                iconBefore={null}
                callback={update}
                initial={filters.oem_number}
                debounceTime={300}
              />
              <Filter
                onClose={closeSorting}
                ref={filterRef}
                callback={update}
              />
              <Sorting
                onClose={closeFilter}
                ref={sortingRef}
                callback={update}
              />
              <button className="btn-primary text-[1.1rem]">Очистить</button>
              {
                isLoading && (
                  <div className="text-orange flex justify-center gap-[10px]">
                      <span>Загрузка данных</span>
                      <div className="relative">
                          <span className="circle border-[3px] border-orange w-[24px]"></span>
                          <span className="absolute w-[50%] aspect-square right-[0] bg-crystal animate-loading origin-bottom-left"></span>
                      </div>
                  </div>
                )
              }
          </form>
      </div>
    )
}