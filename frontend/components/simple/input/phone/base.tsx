'use client'
import Input, {InputProps} from "@/components/simple/input/base";
import {forwardRef} from "react";
import {InputRef} from "@/lib/types/props";
import {ICONS} from "@/constants";
import {UndefinedString} from "@/lib/types/data";

const PhoneInput = forwardRef<InputRef, InputProps>((props, ref) => {

    return (
        <Input
            ref={ref}
            placeholder={"Ввести номер телефона"}
            iconBefore={<ICONS.tel/>}
            regex={[{
                pattern: '^\\d{10}$',
                error: "Введите корректный номер",
            }]}
            type={'tel'}
            useRepr={{
              callback: (repr: string) => {
                const strValue = repr.replace(/\+7|\D/g, '');
                let [newRepr, sym] = ["+7 (___) ___-__-__", '']
                const places = Array.from(newRepr).filter(s => s === "_").length
                for (sym of strValue.substring(0, places)) {
                  newRepr = newRepr.replace("_", sym)
                }
                const end = sym.length > 0 && newRepr.lastIndexOf(sym) || -1
                return new UndefinedString(newRepr.substring(0, end >= 0 ? end + 1 : 0))
              },
              deps: []
            }}
            useValue={{
              callback: (newRepr: string) => new UndefinedString(
                newRepr.replace(/\+7|\D/g, '').substring(0, 10)
              )
            }}
            {...props}
        >
        </Input>
    )
})
PhoneInput.displayName = "PhoneInput";
export default PhoneInput;