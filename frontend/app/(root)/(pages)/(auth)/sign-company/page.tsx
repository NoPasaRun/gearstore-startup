'use client'

import {API_ROUTES as a_router} from "@/constants";
import {usePost} from "@/lib/hooks/api";
import {useRef} from "react";
import {GetBusiness, GetProfile} from "@/models/profile/scheme";
import {redirect} from "next/navigation";
import utils from "@/lib/functions/form";
import Modal, {ModalRef} from "@/components/complex/modal/base";
import FormBusiness from "@/components/complex/form/business/base";

export default function SignCompany() {

  const modalRef = useRef<ModalRef>(null)
  const create = usePost<GetProfile, Partial<GetBusiness>, GetBusiness>(
    a_router.create.business,
    [a_router.get.profile, undefined],
    {
      onSuccess: () => modalRef.current?.open(
        'юр. информация успешна сохранена', 200
      ),
      onError: utils.setModalError(modalRef)
    }, undefined, "update"
  )

  return (
    <div className="mx-auto">
      <h1 className="text-center font-[500] text-[2rem] mb-[25px]">Подтверждение реквизитов<br />компании</h1>
      <FormBusiness
        onSubmit={(data) => create.mutate(data)} />
      <Modal ref={modalRef} onClose={() => redirect("/")} />
    </div>
  )
}