import UndefinedValue, {
  allowed, base,
  UndefinedArray,
  UndefinedBoolean,
  UndefinedNumber,
  UndefinedString
} from "@/lib/types/data";

export interface CallbackProp<S extends allowed> {
    callback?: (key: string, value?: S) => void;
}

export interface DataRef<S extends allowed, T extends UndefinedValue<any>> {
  name: string;
  data: T;
  isValid: boolean;
  setError: (v: string) => void;
  reset: (initial?: S) => void;
  required: boolean;
  repr: string;
}

export interface InputRef extends DataRef<string, UndefinedString> {
  cursor: [number, number]
}
export type SelectRef = DataRef<number, UndefinedNumber>;
export type ListRef = DataRef<number[], UndefinedArray<number>>;
export type CheckboxRef = DataRef<boolean, UndefinedBoolean>;
export type FileRef = DataRef<string[], UndefinedArray<string>>;
export type WidgetRef =  FileRef | InputRef | CheckboxRef | SelectRef;

export interface FormRef {
  reset: () => void;
}