'use client'
import {API_ROUTES as api_router} from "@/constants";
import {FormEvent, forwardRef, RefObject, useImperativeHandle, useRef, useState} from "react";
import Modal, {ModalRef, ModalProps} from "@/components/complex/modal/base";
import {UndefinedString} from "@/lib/types/data";
import {usePost} from "@/lib/hooks/api";


const ModalSms = forwardRef<ModalRef,  ModalProps>((props, ref) => {

  const {
    onClose, onOpen, ...modalProps
  } = props;

  const baseRef = useRef<ModalRef>(null)
  const [verificationId, setVerificationId] = useState(new UndefinedString())
  const [exp, setExp] = useState<Date | undefined>(undefined)
  const [token, setToken] = useState<UndefinedString>(new UndefinedString())
  const [message, setMessage] = useState('')
  const [newPhone, setNewPhone] = useState(new UndefinedString())
  const [confirmedPhone, setConfirmedPhone] = useState<UndefinedString>(
    new UndefinedString()
  )

  const clear = () => {
    setToken(new UndefinedString())
    setNewPhone(new UndefinedString())
    setConfirmedPhone(new UndefinedString())
  }

  const sendSms = usePost<
    undefined,
    {phone_number: string},
    {verification_id: string, exp: Date}
  >(
    api_router.auth.sms, undefined,
    {
      onSuccess: (response, sendData) => {
        setExp(new Date(response.data.exp))
        setVerificationId(
          new UndefinedString(response.data.verification_id)
        )
        setNewPhone(new UndefinedString(sendData.phone_number))
      },
      onError: error => setMessage(
        error.response?.data.detail[0].message || ''
      )
    }
  );

  const confirmPhone = usePost<
    undefined,
    {verification_id: string, verification_code: string},
    {jwt_token: string}
  >(
    api_router.auth.confirm, undefined,
    {
      onSuccess: res => {
        setToken(new UndefinedString(res.data.jwt_token));
        setConfirmedPhone(newPhone);
        (ref as RefObject<ModalRef | null>).current?.close()
      },
      onError: error => setMessage(
        error.response?.data.detail[0].message || ''
      )
    }
  )

  useImperativeHandle(ref, () => ({
    ...(baseRef.current as ModalRef),
    data: token
  }))

  const inputs = Array.from(
    {length: 6}, () => useRef<HTMLInputElement>(null)
  )

  const submit = (e: FormEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!verificationId.value) return;
    const code = inputs.map(
      ref => ref.current?.value || ''
    ).join('')
    confirmPhone.mutate({verification_id: verificationId.value, verification_code: code})
  }

  return (
    <Modal
      ref={baseRef}
      {...modalProps}
      onOpen={() => {
        const phoneNumber = onOpen?.();
        const matched = phoneNumber === confirmedPhone.value;
        if (token.value !== undefined && matched) return false;

        const update = exp && (exp.getTime() > (new Date()).getUTCDate());

        if (update || !verificationId.value || !matched) {
          sendSms.mutate({phone_number: phoneNumber})
          setMessage('')
        }
        return true;
      }}
      onClose={() => {
        inputs.map(ref => {
          if (ref.current) ref.current.value = ''
        })
        if (confirmedPhone.value !== newPhone.value) clear()
        onClose?.()
      }}>
      <form className="flex flex-col gap-[20px] items-center" onSubmit={submit}>
        <div className="flex w-[60%] gap-[20px] mx-auto h-[32px]">
          {
            inputs.map((ref, index) => (
              <input
                className="border-grey border-2 rounded-[5px] min-w-[0] text-[1rem]/[1rem] text-center"
                onInput={(event) => {
                  const isDeletion = (event.nativeEvent as InputEvent).data === null;
                  if (!isDeletion) inputs[index + 1]?.current?.focus()
                }}
                onSelect={(event) => {
                  (event.target as HTMLInputElement).setSelectionRange(1, 1)
                }}
                type="text"
                inputMode="numeric"
                ref={ref}
                key={index}
                maxLength={1}
              />
            ))
          }
        </div>
        <span>{message}</span>
        <button className="btn-primary max-w-fit py-[5px]">
          Отправить
        </button>
      </form>
    </Modal>
  )
})
ModalSms.displayName = "SmsModal"
export default ModalSms;