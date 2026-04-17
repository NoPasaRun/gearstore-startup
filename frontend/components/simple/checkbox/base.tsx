'use client'
import {forwardRef, useEffect, useImperativeHandle, useState} from "react";
import {UndefinedBoolean} from "@/lib/types/data";
import {CallbackProp, DataRef} from "@/lib/types/props";

interface CheckboxProps extends CallbackProp<boolean | number> {
    variants?: [number, string][]
    initial?: boolean | number
    name: string
    required?: boolean
}

const Checkbox = forwardRef<
  DataRef<boolean, UndefinedBoolean>, CheckboxProps
>((props, ref) => {

    const {
        variants, initial,
        callback, name, required
    } = {...{variants: [], required: true}, ...props};
    const [selectedTitle, setSelectedTitle] = useState('')
    const [value, setValue] = useState(new UndefinedBoolean(initial));

    useImperativeHandle(ref, () => ({
        name: name,
        data: value,
        isValid: true,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        setError: (_: string) => {},
        reset: (newInitial) => setValue(new UndefinedBoolean(newInitial)),
        required: required,
        repr: selectedTitle
    }));

    useEffect(() => {
        variants.map(([variantValue, variantTitle]) => {
            if (value.toNumber() === variantValue) setSelectedTitle(variantTitle)
        })
    }, [value.value])

    return (
        <div className="flex gap-[10px]">
            {
                variants.map(([variantValue, variantTitle], index) => (
                    <span
                        className={`btn-primary hover:bg-dark-grey ${value.toNumber() === variantValue && '!bg-orange text-white'} flex-1`}
                        key={index}
                        onClick={() => {
                            setValue(new UndefinedBoolean(variantValue));
                            callback?.(name, variantValue)}
                        }>
                        {variantTitle}
                    </span>
                ))
            }
        </div>
    )
})
Checkbox.displayName = "Checkbox";
export default Checkbox;