'use client'
import {forwardRef, useImperativeHandle, useRef, useState} from "react";
import {DataRef} from "@/lib/types/props";
import {UndefinedArray} from "@/lib/types/data";
import Image from "next/image";
import Modal, {ModalRef} from "@/components/complex/modal/base";
import {ICONS} from "@/constants";
import utils from "@/lib/functions/string";

export interface UploadProps {
  name: string
  limit?: number
  initials?: string[]
  onRemove?: (...images: string[]) => void
  onAdd?: (...images: string[]) => void
  required?: boolean
}

const defaultProps = {
  initials: [],
  limit: 8,
  required: false
} satisfies Partial<UploadProps>


const Upload = forwardRef<
  DataRef<string[], UndefinedArray<string>>, UploadProps
>((props, ref) => {

  const {
    name, initials, limit,
    onRemove, onAdd, required
  } = {...defaultProps, ...props}

  const modalRef = useRef<ModalRef>(null)
  const [isDragOver, setIsDragOver] = useState(false)
  const [value, setValue] = useState(
    new UndefinedArray<string>(limit, ...initials)
  );

  useImperativeHandle(ref, () => ({
    name: name,
    data: value,
    isValid: value.length > 0 && value.length <= limit,
    setError: (_: string) => {},
    reset: (newInitials) => setValue(
      new UndefinedArray<string>(limit, ...(newInitials || []))
    ),
    repr: '',
    required: required
  }))

  const setImages = async (files: FileList | null) => {
    if (files === null) return;
    const totalSize = [0, ...files].reduce(
      // @ts-ignore
      (total, file) => total + file.size
    ) as number
    if (totalSize > 80 * 1024 * 1024) return modalRef.current?.open(
      "слишком большой размер файлов", 400
    )
    const images = await Promise.all(
      [...files].map(file => utils.fileToBase64(file))
    )
    if (!onAdd) {
      setValue(prev => prev.add(...images))
    } else {
      onAdd(...images);
    }
  }

  return (
    <div className="flex-grow-1 flex flex-col gap-[20px]">
      <label
        onDragLeave={(e) => {
          const relatedTarget = e.relatedTarget as Node | null
          if (relatedTarget && e.currentTarget.contains(relatedTarget)) return;
          setIsDragOver(false)}
        }
        onDragEnter={() => setIsDragOver(true)}
        onDragOver={(e) => e.preventDefault()}
        onDrop={async (e) => {
          e.preventDefault()
          setIsDragOver(false)
          await setImages(e.dataTransfer.files)
        }}
        htmlFor={name}
        className={`w-full border-[2px] border-light-grey rounded-[15px] flex flex-col items-center gap-[10px] py-[20px] ${isDragOver && 'border-dashed border-orange bg-light-grey'}`}>
        <span className="text-[1.2rem]">Выберите или перетащите фотографии в область</span>
        <span className="text-dark-grey">Форматы JPEG, JPG или PNG до 10 МБ каждый</span>
        <span className="btn-primary">Выбрать фотографии</span>
      </label>
      <input
        onChange={async (e) => {
          await setImages(e.target.files)
          e.target.value = '';
        }}
        type='file'
        accept="image/*"
        multiple={true}
        name={name}
        id={name}
        className="hidden" />
      <div className="flex flex-wrap gap-[20px] justify-center">
        {
          value.value.map((src, index) => (
            <div key={index} className="relative aspect-[1.618] w-[40%]">
              <Image
                src={src}
                alt={'Uploaded image'}
                fill
                unoptimized
                // @ts-ignore
                position={'absolute'}
                className="rounded-[10px] object-cover-fit border-[2px] rounded-[15px] border-grey"
              />
              <span
                onClick={() => {
                  if (!onRemove) {
                    setValue(prev => prev.remove(src))
                  } else {
                    onRemove(src.split("/").at(-1) || '')
                  }
                }}
                className="flex-center circle duration-200 group hover:bg-orange absolute w-[32px] bg-grey top-[5%] right-[5%] cursor-pointer">
                <ICONS.cross />
              </span>
            </div>
          ))
        }
      </div>
      <Modal ref={modalRef} />
    </div>
  )
})
Upload.displayName = 'Upload'
export default Upload