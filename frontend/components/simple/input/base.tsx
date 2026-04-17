'use client';
import {
  FormEvent,
  forwardRef, InputEvent,
  ReactNode, useEffect,
  useImperativeHandle,
  useRef, useState, KeyboardEvent
} from "react";
import {UndefinedString} from '@/lib/types/data';
import LengthTracker from "./length-tracker/base";
import {CallbackProp, InputRef} from "@/lib/types/props";
import {useAllEffect, useDebounce} from "@/lib/hooks/native";

export interface InputProps extends CallbackProp<string> {
  name: string;
  className?: string;
  classNameContainer?: string;
  placeholder?: string;
  autoComplete?: string;
  minLength?: number;
  maxLength?: number;
  iconBefore?: ReactNode;
  children?: ReactNode;
  type?: string;
  initial?: string;
  regex?: Array<{pattern: string, error: string}>;
  disabled?: boolean;
  required?: boolean;
  useRepr?: { callback: (newRepr: string) => UndefinedString; deps: any[] }
  useValue?: { callback: (newRepr: string) => UndefinedString;}
  debounceTime?: number;
}

const defaultProps = {
    placeholder: "Введите значение",
    autoComplete: "on",
    minLength: 0,
    maxLength: Infinity,
    type: 'text',
    required: true,
    regex: [],
    debounceTime: 100,
    initial: '',
    useRepr: { callback: (newRepr: string) => new UndefinedString(newRepr), deps: []},
    useValue: { callback: (newRepr: string) => new UndefinedString(newRepr)}
} satisfies Partial<InputProps>;

const Input = forwardRef<InputRef, InputProps>((props, ref) => {
    const {
        minLength, iconBefore, callback, debounceTime,
        children, className, classNameContainer, regex, useValue,
        name, required, initial, useRepr, ...rest
    } = { ...defaultProps, ...props } as Omit<InputProps, keyof typeof defaultProps> & typeof defaultProps;

    const errorStyle = "outline-red outline-[1px] bg-light-red"
    const [error, setError] = useState('')
    const [value, setValue] = useState(
      useValue.callback(initial || '')
    )
    const [reprValue, setReprValue] = useState(
      useRepr.callback(initial || '')
    )
    const [cursor, setCursor] = useState([0, 0] as [number, number])
    const [tempValue, setTempValue] = useState('')
    const debounceValue = useDebounce(value, debounceTime)
    const changed = useRef(false)

    useImperativeHandle(ref, () => ({
        name: name,
        data: value,
        reset: (newInitial) => {
          setValue(useValue.callback(newInitial || ''))
          setReprValue(useRepr.callback(newInitial || ''))
          setTempValue('')
          setError('')
        },
        isValid: error.length === 0,
        setError: setError,
        required: required,
        repr: reprValue.toString(),
        cursor: cursor
    }));

    /* Set error on input value check */
    useEffect(() => {
      if (!value.value) return setError('');
      for (const { pattern, error } of regex) {
          if (!new RegExp(pattern).test(value.toString())) return setError(error);
      }
      setError('');
    }, [value])

    /* Call outer callback on debounced value */
    useEffect(() => {
      if (!changed.current) return;
      changed.current = false;
      callback?.(name, debounceValue.value)
    }, [debounceValue])

    /* Update value in onchange cycle. Waiting for both new repr and cursor previous value */
    useAllEffect(() => {
      setValue(
        useValue?.callback(tempValue) || new UndefinedString(tempValue)
      )
    }, [cursor, tempValue])

    /* Programming set of repr value (Example: password visibility switch) */
    useEffect(
      () => setReprValue(useRepr.callback(value.toString())),
      useRepr.deps
    );

    const updateCursor = (e: KeyboardEvent | InputEvent) => {
      setCursor([
        (e.target as HTMLInputElement).selectionStart || 0,
        (e.target as HTMLInputElement).selectionEnd || 0
      ])
    }

    return (
        <div className={`relative ${classNameContainer}`}>
            <div className={`group flex bg-grey px-[12px] rounded-[15px] gap-[15px] items-center justify-start ${className} ${error && errorStyle}`}>
                {
                    iconBefore === undefined ?
                    <LengthTracker isError={error.length > 0} value={value.toString()} minLength={minLength} />
                    : iconBefore
                }
                <input
                    className={`text-[1rem]/[1.8rem] bg-inherit flex-1 min-w-[0] py-[10px]`}
                    name={name}
                    value={reprValue.toString()}
                    onKeyDown={updateCursor}
                    onBeforeInput={updateCursor}
                    minLength={minLength}
                    onChange={(e: FormEvent) => {
                      changed.current = true;
                      const newRepr = (e.target as HTMLInputElement).value;
                      setReprValue(useRepr.callback(newRepr));
                      setTempValue(newRepr)
                    }}
                    {...rest}
                />
                {children}
            </div>
            <span className="absolute ml-[5%] text-red">{error}</span>
        </div>
    )
})
Input.displayName = 'Input';
export default Input;