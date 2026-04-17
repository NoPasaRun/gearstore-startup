'use client'
import {usePost} from "@/lib/hooks/api";
import {API_ROUTES as api_router} from "@/constants";
import {GetProduct} from "@/models/product/scheme";
import {useRef} from "react";
import utils from "@/lib/functions/form";
import FormAd from "@/components/complex/form/ad/base";
import Modal, {ModalRef} from "@/components/complex/modal/base";

export default function AdCreate() {

    const modalRef = useRef<ModalRef>(null);
    const createAd = usePost<GetProduct, Partial<GetProduct>, GetProduct>(
      api_router.create.product, undefined,
      {
          onSuccess: () => modalRef.current?.open(
              'Вы успешно создали объявление', 200
          ),
          onError: utils.setModalError(modalRef)
      }
    )

    return (
      <div className="flex-grow-1">
        <h1 className="mb-[20px]">Создание объявления</h1>
        <FormAd onSubmit={(data) => createAd.mutate(data)} />
        <Modal ref={modalRef} />
      </div>
    )
}