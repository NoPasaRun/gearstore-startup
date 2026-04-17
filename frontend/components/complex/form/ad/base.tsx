'use client'

import {useEffect, useRef, useState} from "react";
import {CheckboxRef, FileRef, InputRef, SelectRef} from "@/lib/types/props";
import {useFetch} from "@/lib/hooks/api";
import {ObjectNode} from "@/lib/types/data";
import {API_ROUTES as a_router, MAIN_ROUTES as m_router} from "@/constants";
import objectUtils from "@/lib/functions/object";
import formUtils from "@/lib/functions/form";
import Link from "next/link";
import {GetProduct, SaveProduct} from "@/models/product/scheme";
import Upload, {UploadProps} from "@/components/simple/upload/base";
import Input from "@/components/simple/input/base";
import Checkbox from "@/components/simple/checkbox/base";
import Select from "@/components/simple/select/base";

interface FormAdProps {
  onSubmit: (data: SaveProduct) => void
  upload?: Partial<UploadProps>
  productId?: number
}

export default function FormAd({onSubmit, upload, productId}: FormAdProps) {

  const containerStyle = "flex gap-[50px] pb-[20px] border-b-[2px] border-grey mb-[20px]"

  const priceRef = useRef<InputRef>(null);
  const conditionRef = useRef<CheckboxRef>(null);
  const descriptionRef = useRef<InputRef>(null);
  const brandRef = useRef<SelectRef>(null);
  const modelRef = useRef<SelectRef>(null);
  const genRef = useRef<SelectRef>(null);
  const typeRef = useRef<SelectRef>(null);
  const oemNumberRef = useRef<InputRef>(null);
  const addressRef = useRef<InputRef>(null);
  const imagesRef = useRef<FileRef>(null);
  const titleRef = useRef<InputRef>(null);
  const refs = [
    priceRef, conditionRef, descriptionRef,
    genRef, typeRef, oemNumberRef, addressRef,
    imagesRef, titleRef
  ];

  const {data: initials} = useFetch<GetProduct>(
    a_router.get.product(productId), undefined, {enabled: productId !== undefined}
  )

  const [brandId, setBrandId] = useState<number | undefined>()
  const [modelId, setModelId] = useState<number | undefined>()

  const reset = () => {
    const brandId = initials?.car_gen?.car_model?.car_brand?.id;
    const modelId = initials?.car_gen?.car_model?.id;
    setBrandId(brandId)
    setModelId(modelId)
    refs.map(ref => ref.current?.reset(
      // @ts-ignore
      initials?.[ref.current?.name]
    ))
    brandRef.current?.reset(brandId)
    modelRef.current?.reset(modelId)
    genRef.current?.reset(initials?.car_gen?.id)
    typeRef.current?.reset(initials?.detail_type?.id)
  }

  useEffect(reset, [initials])

  const {data: brands} = useFetch<ObjectNode[]>(a_router.list.brand, undefined, {
      staleTime: 3600000 * 24
  })
  const {data: types} = useFetch<ObjectNode[]>(a_router.list.type, undefined, {
      staleTime: 3600000 * 24
  })
  const {data: models} = useFetch<ObjectNode[]>(
      a_router.list.model(brandId), undefined,
    { enabled: brandId !== undefined }
  )
  const {data: gens} = useFetch<ObjectNode[]>(
      a_router.list.gen(modelId), undefined,
    {enabled: modelId !== undefined}
  )
  const flatTypes = objectUtils.asTreeArray(types || [], "sub_types")

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        const form = formUtils.beforeSubmit([...refs, brandRef, modelRef])
        if (!form) return;
        onSubmit(formUtils.asArrayValues<SaveProduct>(refs))
      }}>
      <div className={`${containerStyle} max-m:flex-col`}>
        <div className="flex flex-col gap-[40px] flex-grow-1">
          <Input
            ref={priceRef}
            name="price"
            placeholder="Ввести цену"
            maxLength={10}
            iconBefore={null}
            initial={initials?.price?.toString()}
            regex={[
              {pattern: '^\\d+$', error: 'Введите валидное число'}
            ]}
          />
          <Checkbox
            ref={conditionRef}
            variants={objectUtils.enumerate(['Б/У', 'Новое'])}
            name={'condition'}
            initial={initials?.condition}
          />
          <div className="flex gap-[25px] flex-wrap">
            <Input
              ref={titleRef}
              name='title'
              classNameContainer={"flex-grow-1"}
              placeholder='Ввести название'
              maxLength={512}
              iconBefore={null}
              initial={initials?.title}
            />
            <span
              onClick={() => {
                const requiredRefs = [typeRef, brandRef, modelRef, genRef];
                const form = formUtils.beforeSubmit(requiredRefs);
                if (!form) return;
                const title = requiredRefs.map(
                  ref => ref.current?.repr || ''
                ).join(" ")
                titleRef.current?.reset(title)
              }}
              className="btn-primary btn-thirdly">
              Сгенерировать
            </span>
          </div>
          <Input
            ref={descriptionRef}
            name='description'
            placeholder='Ввести описание'
            maxLength={1024}
            iconBefore={null}
            initial={initials?.description}
          />
          <div className="flex flex-col gap-[25px]">
            <Select
              ref={brandRef}
              name={"car_brand_id"}
              title={"Марка"}
              placeholder={"Ввести марку авто"}
              callback={(_, data) => {
                setBrandId(data)
                brandRef.current?.reset(data)
                modelRef.current?.reset()
                genRef.current?.reset()
              }}
              input={{name: 'car_brand_id',}}
              variants={objectUtils.asTreeArray(brands || [])}
              initial={brandId}
            />
            <Select
              ref={modelRef}
              name={"car_model_id"}
              title={"Модель"}
              callback={(_, data) => {
                setModelId(data)
                modelRef.current?.reset(data)
                genRef.current?.reset()
              }}
              placeholder={"Ввести модель авто"}
              variants={objectUtils.asTreeArray(models || [])}
              input={{name: 'car_model_id'}}
              initial={modelId}
            />
            <Select
              ref={genRef}
              name={"car_gen_id"}
              title={"Поколение"}
              variants={objectUtils.asTreeArray(gens || [])}
              placeholder={"Ввести поколение авто"}
              input={{name: 'car_gen_id'}}
              initial={initials?.car_gen?.id}
            />
            <Select
              ref={typeRef}
              name={"detail_type_id"}
              title={"Тип детали"}
              placeholder={"Ввести тип детали"}
              input={{name: 'detail_type_id'}}
              variants={flatTypes}
              allowParentSelection={true}
              initial={initials?.detail_type?.id}
            />
          </div>
          <Input
            ref={oemNumberRef}
            name={"oem_number"}
            placeholder={"Ввести номер детали (Необязательно)"}
            maxLength={16}
            iconBefore={null}
            required={false}
            initial={initials?.oem_number}
          />
          <Input
            ref={addressRef}
            name={'address'}
            maxLength={1024}
            placeholder={'Ввести адрес (Необязательно)'}
            iconBefore={null}
            required={false}
            initial={initials?.address}
          />
        </div>
        <Upload
          name={'images'}
          ref={imagesRef}
          initials={initials?.images || []}
          {...upload} />
      </div>
      <div className="flex gap-[10px] justify-center">
        <span
          className="btn-primary"
          onClick={reset}>
          Отчистить форму
        </span>
        <button className="btn-primary btn-secondary">Сохранить</button>
        <Link className="btn-primary" href={m_router.viewAd}>К моим объявлениям</Link>
      </div>
    </form>
  )
}