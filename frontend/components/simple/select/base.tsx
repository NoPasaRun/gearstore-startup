'use client'
import {forwardRef, ReactNode, useEffect, useImperativeHandle, useRef, useState} from "react";
import Input, {InputProps} from "@/components/simple/input/base";
import {CallbackProp, DataRef, InputRef} from "@/lib/types/props";
import {UndefinedNumber, ArrayNode} from "@/lib/types/data";
import SelectNode from './node/base';
import utils from "@/lib/functions/object";


export interface SelectProps extends CallbackProp<number> {
    title: string;
    name: string,
    placeholder?: string,
    variants?: Array<ArrayNode>,
    iconBefore?: ReactNode,
    allowParentSelection?: boolean
    initial?: number
    input?: InputProps
    className?: string
    required?: boolean
    maxHeight?: number
}


const defaultProps = {
    variants: [],
    allowParentSelection: false,
    required: true,
    maxHeight: 300
} satisfies Partial<SelectProps>


const Select = forwardRef<DataRef<number, UndefinedNumber>, SelectProps>((props, ref) => {

    const {
        initial, title, variants,
        iconBefore, allowParentSelection, required,
        callback, name, input,
        className, maxHeight
    } = {...defaultProps, ...props};

    const inputRef = useRef<InputRef>(null);
    const [value, setValue] = useState(new UndefinedNumber(initial));
    const [items, setItems] = useState<Array<ArrayNode>>([])
    const [filter, setFilter] = useState('')
    const [error, setError] = useState('')
    const [show, setShow] = useState(false)
    const [selectedTitle, setSelectedTitle] = useState(title);
    const selectRef = useRef<HTMLDivElement>(null)

    useImperativeHandle(ref, () => ({
        name: name,
        data: value,
        isValid: !error,
        setError: setError,
        reset: (newInitial) => {
            setValue(new UndefinedNumber(newInitial));
            setError('')
            inputRef.current?.reset()
        },
        required: required,
        repr: selectedTitle
    }));

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setItems(filter ? utils.flatTree(variants).filter(
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
          ([[_, name], data]) => (
            name.toLowerCase().includes(filter.toLowerCase()) && (allowParentSelection || !data.length)
          )) : variants
        )
    }, [variants, filter, allowParentSelection])

    useEffect(() => {
        function showList(e: Event) {
            if (selectRef.current === null) return;
            const target = e.target as HTMLElement;
            if (target !== selectRef.current && !selectRef.current.contains(target)) setShow(false);
        }

        window.addEventListener("mousedown", showList)
        window.addEventListener("touchstart", showList)
        return () => {
            window.removeEventListener("mousedown", showList)
            window.removeEventListener("touchstart", showList)
        }
    })

    useEffect(() => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        for (const [[id, name], _] of utils.flatTree(variants, false)) {
            if (id == value.toNumber()) return setSelectedTitle(name);
        }
        setSelectedTitle(title);
    }, [variants, value])

    return (
        <div className="relative" ref={selectRef}>
            <div className="relative">
                <div
                    className={`btn-primary ${error ? 'outline-[1px] outline-red bg-light-red text-dark-grey' : (items.length > 0 && 'group')} pl-[0] w-full flex items-center justify-between ${items.length === 0 && 'bg-light-grey text-dark-grey !cursor-default'}`}
                    onClick={() => {
                        if (items.length) setShow(!show);
                    }}>
                    <div className="flex items-center">
                        <span className="px-[12px] flex items-center">{iconBefore}</span>
                        <span>{selectedTitle}</span>
                    </div>
                    <span className={`arrow w-[12px] float-right ${show ? 'rotate-135' : 'rotate-315 translate-y-[0.25rem]'}`}></span>
                </div>
                <span className="absolute text-red pl-[5%]">{error}</span>
            </div>
            <div className={`absolute w-full rounded-[10px] bg-grey ${!show && 'scale-[0]'} duration-200 origin-top z-low mt-[10px]`}>

                {
                    input && (
                        <div className="p-[10px]">
                            <Input
                                className={`!border-[1px] !border-grey !rounded-[5px] !bg-crystal`}
                                ref={inputRef}
                                iconBefore={null}
                                callback={(_, value) => setFilter(
                                  value && value?.toString() || ''
                                )}
                                {...input}
                            />
                        </div>
                    )
                }
                <ul
                  className={`flex flex-col overflow-y-auto ${className}`}
                  style={{ scrollbarGutter: 'stable', maxHeight: maxHeight + 'px'}}>
                    {
                        items.map(([[id, title], data], index) => (
                            <SelectNode
                                key={`${index}`}
                                parentKey={`${index}`}
                                id={Number(id)}
                                title={title}
                                callback={(nodeId) => {
                                    setValue(new UndefinedNumber(nodeId));
                                    setShow(false)
                                    callback?.(name, nodeId)
                                    setError('')
                                }}
                                data={data}
                                depth={0}
                                allowSelect={allowParentSelection || !data.length}
                            />
                        ))
                    }
                </ul>
            </div>
        </div>
    )
})
Select.displayName = "Select";
export default Select;