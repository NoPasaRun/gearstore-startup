'use client'
import ModalComplaint from "@/components/complex/modal/complaint/base";
import {useRef} from "react";
import {ModalRef} from "@/components/complex/modal/base";
import Link from "next/link";
import {MAIN_ROUTES as m_router} from "@/constants";
import {GetProduct} from "@/models/product/scheme";

export default function Buttons({product}: {product: GetProduct}) {

  const modalRef = useRef<ModalRef>(null)

  return (
    <div className="flex gap-[10px] flex-wrap mb-[10px]">
      <Link
        href={m_router.chat(product.profile.id, product.id)}
        className="btn-primary btn-secondary py-[2px] px-[10px] min-w-max">
        Связаться с продавцом
      </Link>
      <span
        onClick={() => modalRef.current?.open(
          '', undefined, 'Отправить жалобу'
        )}
        className="btn-primary btn-thirdly py-[2px] px-[10px] min-w-max">Отправить жалобу</span>
      <ModalComplaint productId={product.id} ref={modalRef} />
    </div>
  )
}