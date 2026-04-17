export type base = boolean | string | number;
export type allowed = base | readonly base[];

export default abstract class UndefinedValue<T extends allowed> {

  protected readonly _value?: T;

  protected constructor(value?: T) {
    this._value = value;
  }

  toNumber(): number {
    return Number(this._value);
  }

  toString(): string {
    return this._value !== undefined ? this._value.toString() : '';
  }

  get value(): T | undefined {
    return this._value;
  }

}

export class UndefinedNumber extends UndefinedValue<number> {

    constructor(value?: base) {
      const numberValue = Number(value);
      const isNumberCondition = !Number.isNaN(numberValue) && value?.toString().length;
      super(isNumberCondition ? Number(numberValue) : undefined);
    }
}

export class UndefinedString extends UndefinedValue<string> {

  constructor(value?: string) {super(value || undefined)}

  insert(text: string, start: number, end: number = start): UndefinedString {
    const before = this.toString().slice(0, start);
    const after = this.toString().slice(end);
    return new UndefinedString(before + text + after);
  }

  delete(start: number, end: number = start): UndefinedString {
    const before = this.toString().slice(0, start);
    const after = this.toString().slice(end);
    return new UndefinedString(before + after);
  }

  get length(): number {
    return this.toString().length;
  }
}

export class UndefinedBoolean extends UndefinedValue<boolean> {
  constructor(value?: base) {
    if (typeof value === 'string') value = Number(value);
    super(Boolean(value));
  }
}

export class UndefinedArray<S extends base> extends UndefinedValue<readonly S[]> {
  constructor(length: number, ...args: S[]) {
    super(Array.from(
      {length: length},
      (_, index) => (args[index] as S))
    );
  }

  add(...values: S[]): UndefinedArray<S> {
    return new UndefinedArray<S>(
      this.length, ...(this.value || []), ...values
    )
  }

  remove(value: S): UndefinedArray<S> {
    const index = this._value?.indexOf(value)
    if (
      index === undefined ||
      index < 0 ||
      this._value === undefined
    ) return new UndefinedArray<S>(this.length);

    return new UndefinedArray<S>(
      this.length,
      ...(this._value.slice(0, index)),
      ...(this._value.slice(index + 1))
    )
  }

  get length(): number {
    return this._value?.length || 0;
  }

  get value(): readonly S[] {
    return (this._value || []).filter(v => v !== undefined);
  }
}

export type ArrayNode = [[number, string], ArrayNode[]];
export type ObjectNode = {id: number, name: string} & Record<string, ObjectNode[]>;
export type Error = {detail: {field: string, message: string}[]};
export type Response<T> = {status_code: number, data: T}
export type Filter<T> = Record<keyof T, allowed | undefined | null>
export type QueryKeyT = [string, object | undefined]
export type Strategy = "set" | "reset" | "update" | "pop&push" | 'pop' | 'push'