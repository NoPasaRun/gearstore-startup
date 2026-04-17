'use client'
import Modal, {ModalProps, ModalRef} from "@/components/complex/modal/base";
import {API_ROUTES as api_router, MAIN_ROUTES as m_router} from "@/constants";
import {forwardRef, RefObject, useEffect, useRef, useState} from "react";
import {GetBusiness, GetProfile} from "@/models/profile/scheme";
import {redirect} from "next/navigation";
import {useFetch, usePatch} from "@/lib/hooks/api";
import FormBusiness from "@/components/complex/form/business/base";
import {FormRef} from "@/lib/types/props";
import utils from "@/lib/functions/form";


const ModalBusiness = forwardRef<ModalRef, ModalProps>(
  (props, ref) => {

  const [enabled, setEnabled] = useState(false)
  const {onOpen, onClose, ...modalProps} = {...props}
  const formRef = useRef<FormRef>(null)
  const alertRef = useRef<ModalRef>(null)

  const {data: profile} = useFetch<GetProfile>(
    api_router.get.profile, undefined, {enabled: enabled}
  )

  const update = usePatch<GetProfile, Partial<GetBusiness>, GetBusiness>(
    api_router.patch.business, [api_router.get.profile, undefined],
    {
      onSuccess: () => alertRef.current?.open(
        'юр. информация успешна сохранена', 200
      ),
      onError: utils.setModalError(alertRef)
    }
  )

  useEffect(() => {formRef.current?.reset()}, [profile?.business_profile])

  return (
    <div>
      <Modal
        ref={ref}
        onOpen={() => {
          onOpen?.()
          setEnabled(true)
          if (!profile?.business_profile) redirect(m_router.signCompany);
          return true
        }}
        onClose={() => formRef.current?.reset()}
        {...modalProps}>
        <FormBusiness
          ref={formRef}
          onSubmit={(data) => update.mutate(data)}
          initials={profile?.business_profile}
          onClose={() => {
            (ref as RefObject<ModalRef>).current?.close()
            onClose?.()
          }}
        />
      </Modal>
      <Modal ref={alertRef}/>
    </div>
  )
})
ModalBusiness.displayName = "ModalBusiness";
export default ModalBusiness;