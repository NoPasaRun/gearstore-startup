'use client'
import {MAIN_ROUTES as m_router, API_ROUTES as a_router} from "@/constants";
import {redirect} from "next/navigation";
import {useDelete, usePrefetch} from "@/lib/hooks/api";
import Modal, {ModalRef} from "@/components/complex/modal/base";
import {useRef} from "react";
import {
  DataProduct,
  FilterProduct,
  GetProduct,
  ListProduct
} from "@/models/product/scheme";
import useQueryParams from "@/lib/hooks/query";

export default function Buttons({product}: {product: ListProduct}) {

  const [filters] = useQueryParams<Partial<FilterProduct>>()
  const modalRef = useRef<ModalRef>(null);
  const deleteProduct = useDelete<DataProduct, undefined, undefined>(
    a_router.delete.product(product.id), [a_router.list.my.product, filters],
    {
      onSuccess: () => modalRef.current?.open(
      "объявление успешно удалено", 200
      )
    },
    (old) => ({
      count: old?.count || 0,
      products: old?.products.filter(p => p.id !== product.id) || [],
    }), undefined
  )
  const {start} = usePrefetch<GetProduct>(a_router.get.product(product.id))

  return (
    <div className="flex gap-[20px] flex-wrap justify-center">
      <span
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation()
          deleteProduct.mutate(undefined)
        }}
        className="btn-primary">
        Удалить
      </span>
      <span
        className="btn-primary"
        onMouseOver={() => start()}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          redirect(m_router.editAd(product.slug))
        }}>
        Редактировать
      </span>
      <Modal ref={modalRef} />
    </div>
  )
}