import {UndefinedNumber} from "@/lib/types/data";

export default class Base {
    private readonly _id: UndefinedNumber;

    constructor(id?: number) {
        this._id = new UndefinedNumber(id);
    }

    get id(): number | undefined {
        return this._id.value;
    }
}