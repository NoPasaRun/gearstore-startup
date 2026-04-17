'use client'
import Modal, {ModalProps, ModalRef} from "@/components/complex/modal/base";
import {API_ROUTES as api_router} from "@/constants";
import {FormEvent, forwardRef, RefObject, useRef} from "react";
import {usePost} from "@/lib/hooks/api";
import utils from "@/lib/functions/form";
import Input from "@/components/simple/input/base";
import {InputRef} from "@/lib/types/props";
import formUtils from "@/lib/functions/form";

const ModalComplaint = forwardRef<ModalRef, ModalProps & {productId: number}>(
  (props, ref) => {

  const {productId, ...modalProps} = {...props}
  const alertRef = useRef<ModalRef>(null)
  const reasonRef = useRef<InputRef>(null)

  const create = usePost<undefined, string, undefined>(
    api_router.create.complaint(productId), undefined,
    {
      onSuccess: () => {
        alertRef.current?.open(
          'Жалоба отправлена', 200
        );
      },
      onError: utils.setModalError(alertRef),
      onSettled: () => {
        reasonRef.current?.reset();
        (ref as RefObject<ModalRef | null>).current?.close()
      }
    }
  )

  const submit = (e: FormEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const form = formUtils.beforeSubmit([reasonRef])
    if (!form) return;
    create.mutate(form['reason'].data.toString())
  }

  return (
    <>
      <Modal
        ref={ref}
        {...modalProps}>
        <form onSubmit={submit} className={'flex flex-col gap-[20px] items-center'}>
          <Input
            iconBefore={null}
            maxLength={128}
            placeholder={'Опишите вашу жалобу'}
            classNameContainer={`w-full`}
            ref={reasonRef}
            name={'reason'}
          />
          <button className="btn-primary btn-secondary">Отправить</button>
        </form>
      </Modal>
      <Modal ref={alertRef}/>
    </>
  )
})
ModalComplaint.displayName = "ModalBusiness";
export default ModalComplaint;