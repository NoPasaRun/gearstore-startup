'use client'
import {createContext, ReactNode, useContext, useEffect, useState} from "react";
import {Filter} from "@/lib/types/data";

const QueryParamsContext = createContext<
  {params: any, updateParams: (updates: Partial<Filter<any>>) => void} | undefined
>(
  undefined
);

export function QueryParamsProvider<T>(props: {children: ReactNode, filters: Partial<T>}) {

  const {children, filters} = props;
  const [params, setParams] = useState(filters)

  useEffect(() => {
    const query = Object.entries(params).map(
      ([key, value]) => `${key}=${value}`
    ).join('&')
    const newUrl = `${window.location.pathname}${query ? `?${query}` : ''}`
    window.history.replaceState(null, '', newUrl)
  }, [params])

  const updateParams = (updates: Partial<Filter<T>>) => {
    setParams(prev => {
      const newParams = {...prev}
      Object.entries(updates).forEach(([key, value]) => {
        if (value === undefined) {
          delete newParams[key as keyof T]
        } else {
          newParams[key as keyof T] = value as T[keyof T]
        }
      })
      return newParams
    })
  }
  return (
    <QueryParamsContext.Provider value={{ params: params, updateParams }}>
      {children}
    </QueryParamsContext.Provider>
  );
}

export default function useQueryParams<T>(): [T, (updates: Partial<Filter<T>>) => void] {
  const context = useContext(QueryParamsContext);
  if (!context) {
    throw new Error('useQueryParams must be used within QueryParamsProvider');
  }
  return [context.params, context.updateParams];
}