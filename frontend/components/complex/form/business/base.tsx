'use client'
import Input from "@/components/simple/input/base";
import {GetBusiness} from "@/models/profile/scheme";
import {FormEvent, forwardRef, useImperativeHandle, useRef} from "react";
import {FormRef, InputRef} from "@/lib/types/props";
import utils from "@/lib/functions/form";

interface FormBusinessProps {
  initials?: GetBusiness;
  onSubmit: (form: Partial<GetBusiness>) => void;
  onClose?: () => void;
}

const FormBusiness = forwardRef<FormRef, FormBusinessProps>((props, ref) => {

  const {initials, onSubmit, onClose} = {...props}
  const ogrnRef = useRef<InputRef>(null);
  const innRef = useRef<InputRef>(null)
  const legalAddressRef = useRef<InputRef>(null)
  const companyNameRef = useRef<InputRef>(null)
  const refs = [ogrnRef, innRef, legalAddressRef, companyNameRef]

  useImperativeHandle(ref, () => ({
    reset: () => refs.map(ref => ref.current?.reset(
      // @ts-ignore
      initials?.[ref.current?.name]
    ))
  }))

  function getUpdateData() {
    const form = utils.asArrayValues<Partial<GetBusiness>>(refs, initials)
    if (Object.entries(form).length > 0) return form;
    return undefined;
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    const form = utils.beforeSubmit(refs)
    if (!form) return;
    const data = getUpdateData()
    if (data) onSubmit(data)
  }

  return (
    <form
      className="flex flex-col mx-auto gap-[30px] max-w-full"
      onSubmit={submit}>
      <Input
        ref={innRef}
        name={"inn"}
        placeholder={"Ввести ИНН"}
        minLength={10}
        maxLength={10}
        regex={[
          {pattern: '^.{10}$', error: 'ИНН юр. лиц состоит из 10 символов'},
          {pattern: '^\\d+$', error: 'ИНН должен содержать только цифры'}
        ]}
        initial={initials?.inn}
      />
      <Input
        ref={ogrnRef}
        name={"ogrn"}
        placeholder={"Ввести ОГРН"}
        minLength={13}
        maxLength={13}
        regex={[
          {pattern: '^.{13}$', error: 'ОГРН состоит из 10 символов'},
          {pattern: '^\\d+$', error: 'ОГРН должен содержать только цифры'}
        ]}
        initial={initials?.ogrn}
      />
      <Input
        ref={companyNameRef}
        name={"company_name"}
        placeholder={"Ввести название компании"}
        minLength={3}
        regex={[
          {pattern: '^.{3,}$', error: 'Название должно быть больше 3 символов'}
        ]}
        initial={initials?.company_name}
      />
      <Input
        ref={legalAddressRef}
        name={"legal_address"}
        placeholder={"Ввести юридический адрес"}
        minLength={3}
        regex={[
          {pattern: '^.{3,}$', error: 'Адрес должен быть больше 3 символов'}
        ]}
        initial={initials?.legal_address}
      />
      <div className="flex gap-[10px]">
        {
          onClose && (
            <span
              onClick={onClose}
              className="btn-primary btn-thirdly text-center">
              Личные данные
            </span>
          )
        }
        <button className="btn-primary btn-secondary mx-auto">
          Сохранить
        </button>
      </div>
    </form>
  )
})
FormBusiness.displayName = "FormBusiness";
export default FormBusiness;
