import {WidgetRef} from "@/lib/types/props";
import {Error} from "@/lib/types/data";
import {RefObject} from "react";
import {AxiosError} from "axios";
import {ModalRef} from "@/components/complex/modal/base";

const asArrayData = (refs: RefObject<WidgetRef | null>[])  => {
    return Object.fromEntries(
        refs.map(ref => [ref.current?.name, ref.current])
    ) as Record<string, WidgetRef>
}

function setErrors(refs: RefObject<WidgetRef | null>[], modal: RefObject<ModalRef | null>) {
  return (error: AxiosError<Error, any>) => {
    const form = asArrayData(refs)
    error.response?.data.detail.map(value => {
        if (form[value.field]) {
            form[value.field].setError(value.message);
        } else {
            return modal.current?.open(value.message, error.status)
        }
    })
  }
}

const asArrayValues = <DataModel>(refs: RefObject<WidgetRef | null>[], previousData?: DataModel) => {
    return Object.fromEntries(
      Object.entries(asArrayData(refs)).map(
        ([name, ref]) => ([name, ref.data.value])
      ).filter(([name, newValue]) => (
        previousData?.[name as keyof DataModel] != newValue
      ))
    ) as DataModel
}

function beforeSubmit(refs: RefObject<WidgetRef | null>[]) {
  const form = asArrayData(refs)
  let exit = false;
  for (const [_, field] of Object.entries(form)) {
      if (!field.isValid ) exit = true;
      if (field.data.value === undefined && field.required) {
        field.setError('Заполните поле');
        exit = true;
      }
  }
  if (exit) return;
  return form;
}

function setModalError(modal: RefObject<ModalRef | null>) {
  return (error: AxiosError<Error, any>) => {
    const message = error?.response?.data.detail[0].message;
    message && modal.current?.open(
      message, 400
    )
  }
}

const utils = {
  setErrors, beforeSubmit, setModalError, asArrayData, asArrayValues
};
export default utils;