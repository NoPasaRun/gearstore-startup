'use client'
import {
    API_ROUTES as api_router, EMAIL_VALIDATOR,
    ICONS,
    LEGAL_ROUTES as l_routes,
    MAIN_ROUTES as m_routes
} from "@/constants";
import {useFetch, usePost} from "@/lib/hooks/api";
import {ObjectNode} from "@/lib/types/data";
import {FormEvent, useRef} from "react";
import {InputRef, SelectRef} from "@/lib/types/props";
import {CreateProfile, GetProfile} from "@/models/profile/scheme";
import Input from "@/components/simple/input/base";
import Select from "@/components/simple/select/base";
import objectUtils from "@/lib/functions/object";
import formUtils from '@/lib/functions/form';
import PasswordInput from "@/components/simple/input/password/base";
import Link from "next/link";
import Modal, {ModalRef} from "@/components/complex/modal/base";
import {useRouter} from 'next/navigation';
import ModalSms from "@/components/complex/modal/sms/base";
import PhoneInput from "@/components/simple/input/phone/base";


const SignUp = () => {

    const labelStyle = "group flex mt-[0.5rem] min-w-[20px] aspect-square";

    const router = useRouter();
    const {data: locations} = useFetch<ObjectNode[]>(api_router.list.location);
    const alertRef = useRef<ModalRef>(null);
    const smsRef = useRef<ModalRef>(null);
    const emailRef = useRef<InputRef>(null);
    const passwordRef = useRef<InputRef>(null);
    const nameRef = useRef<InputRef>(null)
    const cityRef = useRef<SelectRef>(null)
    const phoneRef = useRef<InputRef>(null)

    const refs = [emailRef, passwordRef, nameRef, cityRef, phoneRef]
    const register = usePost<GetProfile, CreateProfile, GetProfile>(
      api_router.auth.signUp, [api_router.get.profile, undefined],
      {
          onSuccess: () => alertRef.current?.open(
            'Вы успешно зарегистрировались', 200
          ),
          onError: formUtils.setErrors(refs, alertRef)
      }
    );

    function createProfile() {
        if (!smsRef.current || !smsRef.current.data.value) return;

        const form = formUtils.asArrayValues<CreateProfile>(refs);
        form.jwt_token = smsRef.current.data.toString()
        register.mutate(form)
    }

    function submit(e: FormEvent) {
        e.preventDefault()
        const form = formUtils.beforeSubmit(refs)
        if (!form) return;
        if(!(e.target as HTMLFormElement).legal.checked) {
            return alertRef.current?.open(
                'нужно принять лицензионное соглашение для продолжения',
                undefined, 'Лицензионное соглашение'
            )
        }
        smsRef.current?.open(
          '', undefined, 'Введите код из смс'
        )
    }

    return (
        <div className="flex-grow-1">
            <h1 className="text-center font-[500] text-[3rem] mb-[25px]">Регистрация</h1>
            <form className="flex flex-col w-[350px] mx-auto gap-[30px]" onSubmit={submit}>
                <Input
                    regex={[{
                        pattern: EMAIL_VALIDATOR,
                        error: "Введите корректную почту",
                    }]}
                    ref={emailRef}
                    name={"email"}
                    autoComplete={"email"}
                    placeholder={"Ввести email"}
                    iconBefore={<ICONS.email/>}
                />
                <Input
                    ref={nameRef}
                    name={"name"}
                    autoComplete={"username"}
                    placeholder={"Ввести имя"}
                    iconBefore={<ICONS.atom/>}
                />
                <Select
                    ref={cityRef}
                    name={'city_id'}
                    placeholder={'Ввести город'}
                    title={'Город'}
                    variants={objectUtils.asTreeArray(locations || [], "cities")}
                    input={{name: 'city_id'}}
                    iconBefore={<ICONS.home/>}
                />
                <PhoneInput ref={phoneRef} autoComplete={'tel'} name={'phone_number'} />
                <PasswordInput autoComplete={"new-password"} ref={passwordRef}/>
                <div className="text-[1.1rem] flex flex-col gap-[10px]">
                    <div className="flex items-start gap-[10px]">
                        <label htmlFor="legal" className={labelStyle}>
                            <input type="checkbox" id="legal" name="legal" className="group w-[0] h-[0]"/>
                            <span className="checkbox"></span>
                        </label>
                        <label htmlFor="legal" className="text-[0.9rem]">
                            Я даю Согласие на обработку
                            <Link className="main-link ml-[0]" href={l_routes.personal}>персональных данных</Link>
                            в соответствии с
                            <Link className="main-link ml-[0]" href={l_routes.policy}>Политикой обработки</Link>
                            и даю согласие на обработку персональных данных.
                        </label>
                    </div>
                    <div className="flex items-start gap-[10px]">
                        <label htmlFor="mailing" className={`${labelStyle} mt-[0]`}>
                            <input type="checkbox" id="mailing" name="mailing" className="group w-[0] h-[0]"/>
                            <span className="checkbox"></span>
                        </label>
                        <label htmlFor="mailing" className="text-[0.9rem]">
                            Я даю Согласие на <Link className="main-link" href={l_routes.mailing}>получение
                            рассылки</Link>.
                        </label>
                    </div>
                    <span className="text-center">
                    Есть аккаунта?
                    <Link href={m_routes.signIn} className="main-link">Войти</Link>
                </span>
                </div>
                <button className="btn-primary btn-secondary mx-auto">
                    Зарегистрироваться
                </button>
                <Modal
                  iconBefore={
                    <span className="flex-center circle bg-light-red w-[32px] p-[5px]">
                        <ICONS.triangle className="text-red"/>
                    </span>
                  }
                  ref={alertRef}
                  onClose={() => {
                      if (!register.isSuccess) return;
                      router.push("/");
                      router.refresh()
                  }}
                />
                <ModalSms
                  ref={smsRef}
                  onClose={createProfile}
                  onOpen={() => phoneRef.current?.data.toString()}
                />
            </form>
        </div>
    )
}
export default SignUp;