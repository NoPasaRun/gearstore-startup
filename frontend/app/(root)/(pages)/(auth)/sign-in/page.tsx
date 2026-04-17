'use client'
import Link from "next/link";
import {
  EMAIL_VALIDATOR,
  ICONS,
  MAIN_ROUTES as m_router,
  API_ROUTES as api_router
} from "@/constants";
import {FormEvent, useRef} from "react";
import {InputRef} from "@/lib/types/props";
import utils from "@/lib/functions/form";
import {usePost} from "@/lib/hooks/api";
import {useRouter} from "next/navigation";
import Modal, {ModalRef} from "@/components/complex/modal/base";
import Input from "@/components/simple/input/base";
import PasswordInput from "@/components/simple/input/password/base";

export default function SignIn() {

    const router = useRouter()
    const emailRef = useRef<InputRef>(null);
    const passwordRef = useRef<InputRef>(null);
    const alertRef = useRef<ModalRef>(null)
    const refs = [emailRef, passwordRef];
    const signIn = usePost<undefined, {email: string, password: string}, undefined>(
      api_router.auth.signIn, [api_router.get.profile, undefined],
      {
        onSuccess: () => {
          alertRef.current?.open(
            'Вы успешно зашли в аккаунт', 200
          )
        },
        onError: utils.setErrors(refs, alertRef),
      },
      undefined,
      "reset"
    )

    function submit(e: FormEvent<HTMLFormElement>) {
      e.preventDefault();
      const form = utils.beforeSubmit(refs)
      if (!form) return;
      signIn.mutate({
        email: form.email.data.toString(),
        password: form.password.data.toString()
      })
    }

    return (
        <div className="flex-grow-1">
            <h1 className="text-center font-[500] text-[3rem] mb-[25px]">Войти</h1>
            <form className="flex flex-col w-[300px] mx-auto gap-[40px]" onSubmit={submit}>
                <Input
                    regex={[{
                      pattern: EMAIL_VALIDATOR,
                      error: "Введите корректную почту",
                    }]}
                    ref={emailRef}
                    name={"email"}
                    autoComplete={"email"}
                    placeholder={"Ввести email"}
                    iconBefore={<ICONS.email />}
                />
                <PasswordInput autoComplete={'current-password'} ref={passwordRef} />
                <div className="flex flex-col gap-[10px] items-center">
                    <span>Нет аккаунта?<Link href={m_router.signUp} className="main-link">Зарегистрируйтесь</Link></span>
                    <span>Забыли пароль?<Link href={m_router.dropPass} className="main-link">Восстановите</Link></span>
                </div>
                <button className="btn-primary btn-secondary mx-auto">Войти</button>
            </form>
            <Modal
              iconBefore={
                <span className="flex-center circle bg-light-red w-[32px] p-[5px]">
                    <ICONS.triangle className="text-red"/>
                </span>
              }
              ref={alertRef}
              onClose={() => {
                if (!signIn.isSuccess) return;
                router.push("/")
                router.refresh()
              }}
            />
        </div>
    )
}