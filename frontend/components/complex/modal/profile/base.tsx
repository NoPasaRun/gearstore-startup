'use client'
import {FormEvent, forwardRef, RefObject, useEffect, useRef, useState} from "react";
import Modal, {ModalRef} from "@/components/complex/modal/base";
import {ObjectNode} from "@/lib/types/data";
import Input from "@/components/simple/input/base";
import {API_ROUTES as api_router, EMAIL_VALIDATOR, ICONS} from "@/constants";
import Select from "@/components/simple/select/base";
import formUtils from "@/lib/functions/form";
import {useFetch, usePatch} from "@/lib/hooks/api";
import {CheckboxRef, InputRef, SelectRef} from "@/lib/types/props";
import {GetProfile, PatchProfile} from "@/models/profile/scheme";
import Checkbox from "@/components/simple/checkbox/base";
import objectUtils from "@/lib/functions/object";
import ModalSms from "@/components/complex/modal/sms/base";
import ModalBusiness from "@/components/complex/modal/business/base";
import PhoneInput from "@/components/simple/input/phone/base";


const ModalProfile = forwardRef<ModalRef>((_, ref) => {

  const [enabled, setEnabled] = useState(false)
  const close = () => {
    refs.map(ref => ref.current?.reset(
      // @ts-ignore
      profile?.[ref.current?.name]
    ))
  }

  const alertRef = useRef<ModalRef>(null)
  const businessRef = useRef<ModalRef>(null)
  const {data: locations} = useFetch<ObjectNode[]>(
    api_router.list.location, undefined, {enabled: enabled}
  );
  const {data: profile} = useFetch<GetProfile>(
    api_router.get.profile, undefined, {enabled: enabled}
  )
  const update = usePatch<GetProfile, Partial<PatchProfile>, GetProfile>(
    api_router.get.profile, undefined,
    {
      onSuccess: () => alertRef.current?.open(
      'Вы успешно обновили данные', 200
      )
    }
  )
  const emailRef = useRef<InputRef>(null);
  const nameRef = useRef<InputRef>(null)
  const cityRef = useRef<SelectRef>(null)
  const phoneRef = useRef<InputRef>(null)
  const isPhoneVisibleRef = useRef<CheckboxRef>(null)
  const refs = [
    nameRef, cityRef,
    isPhoneVisibleRef,
    emailRef, phoneRef
  ]
  const smsRef = useRef<ModalRef>(null)

  function getUpdateData() {
    const form = formUtils.asArrayValues<Partial<PatchProfile>>(
      [nameRef, cityRef, isPhoneVisibleRef], profile
    )
    const token = smsRef.current?.data.value;
    if (token) form.jwt_token = token;
    if (Object.entries(form).length > 0) return form;
    return undefined;
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    const form = formUtils.beforeSubmit(refs)
    if (!form) return;
    if (form['phone'].data.value !== profile?.phone) {
      return smsRef.current?.open('', undefined, 'Введите код из смс')
    }
    const data = getUpdateData()
    if (data) update.mutate(data)
  }

  useEffect(() => profile && close(), [profile, ...refs.map(ref => ref.current)])

  return (
    <div>
      <Modal
        ref={ref}
        onOpen={() => {setEnabled(true);return true}}
        onClose={close}>
        <form className="flex flex-col gap-[30px]" onSubmit={submit}>
          <Input
              regex={[{
                  pattern: EMAIL_VALIDATOR,
                  error: "Введите корректную почту",
              }]}
              initial={profile?.email}
              ref={emailRef}
              name={"email"}
              autoComplete={"email"}
              placeholder={"Ввести email"}
              iconBefore={<ICONS.email/>}
              disabled={true}
          />
          <Input
              ref={nameRef}
              name={"name"}
              autoComplete={"username"}
              placeholder={"Ввести имя"}
              iconBefore={<ICONS.atom/>}
              initial={profile?.name}
          />
          <Select
              ref={cityRef}
              name={'city_id'}
              placeholder={'Ввести город'}
              title={'Город'}
              variants={objectUtils.asTreeArray(locations || [], "cities")}
              input={{name: 'city_id'}}
              iconBefore={<ICONS.home/>}
              className={'!max-h-[150px]'}
              initial={profile?.city_id}
          />
          <div className="flex flex-col items-stretch gap-[10px]">
            <span className="max-w-[80%] text-center mx-auto">Показать/скрыть номер телефона от других пользователей:</span>
            <Checkbox
              ref={isPhoneVisibleRef}
              name={'is_phone_visible'}
              initial={profile?.is_phone_visible}
              variants={objectUtils.enumerate(['Скрыть', 'Показать'])}
            />
          </div>
          <PhoneInput ref={phoneRef} initial={profile?.phone} name={'phone'} />
          <div className="flex justify-between gap-[10px]">
            <span
              onClick={() => businessRef.current?.open(
                '', undefined, 'Обновить юр. информацию'
              )}
              className="btn-primary btn-secondary">
              Юр. информация
            </span>
            <button className="btn-primary btn-thirdly flex-grow-1 max-w-full">Обновить</button>
          </div>
        </form>
      </Modal>
      <ModalSms
        ref={smsRef}
        onOpen={() => phoneRef.current?.data.toString()}
        onClose={() => {
          const data = getUpdateData();
          if (data) update.mutate(data)
          else phoneRef.current?.reset(profile?.phone)
        }}
      />
      <ModalBusiness
        ref={businessRef}
        onOpen={() => {
          const modal = (ref as RefObject<ModalRef | null>).current
          modal?.close()
          return true;
        }}
        onClose={() => {
          const modal = (ref as RefObject<ModalRef | null>).current
          modal?.open(
            '', undefined, 'Обновление данных профиля'
          )
        }}
      />
      <Modal ref={alertRef} />
    </div>
  )
})
ModalProfile.displayName = 'ProfileModal'
export default ModalProfile;