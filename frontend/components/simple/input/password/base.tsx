'use client'
import Input, {InputProps} from "@/components/simple/input/base";
import {forwardRef, RefObject, useState} from "react";
import {InputRef} from "@/lib/types/props";
import {ICONS, PASSWORD_VALIDATOR} from "@/constants";
import {UndefinedString} from "@/lib/types/data";

const PasswordInput = forwardRef<InputRef, Omit<InputProps, "name">>((props, ref) => {

    const [show, setShow] = useState(false);

    return (
        <Input
            ref={ref}
            regex={[
              {
                pattern: '^.{8,}$',
                error: "В пароле должно быть от 8 символов",
              },
              {
                pattern: PASSWORD_VALIDATOR,
                error: "Пароль должен содержать цифры и буквы"
              }
            ]}
            name={"password"}
            placeholder={"Ввести пароль"}
            minLength={8}
            useRepr={{
              callback: (newRepr) => new UndefinedString(show ? newRepr : "*".repeat(newRepr.length)),
              deps: [show]
            }}
            useValue={{
              callback: (newRepr: string) => {
                const input = (ref as RefObject<InputRef | null>).current;
                if (!input) return new UndefinedString()
                if (show) return new UndefinedString(newRepr);
                const inserted = newRepr.replaceAll("*", "")
                const cursor = input.cursor;
                return inserted.length > 0 ?
                  input.data.insert(inserted, ...cursor) :
                  input.data.delete(...(
                      cursor[0] === cursor[1] ?
                      [cursor[0] - 1, cursor[1]] as const :
                      cursor
                  ))
              }
            }}
            {...props}
        >
            <span className="absolute cursor-pointer top-[1rem] right-[5%] text-[1rem]/[1rem]" onClick={() => setShow(!show)}>
                {show ? <ICONS.eyeOpened className="group text-dark-grey" /> : <ICONS.eyeClosed className="group text-dark-grey" />}
            </span>
        </Input>
    )
})
PasswordInput.displayName = "PasswordInput";
export default PasswordInput;