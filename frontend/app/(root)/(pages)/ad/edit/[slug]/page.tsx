'use client'
import {API_ROUTES as a_router, MAIN_ROUTES as m_router} from "@/constants";
import FormAd from "@/components/complex/form/ad/base";
import {useFetch, usePost, usePatch, useDelete} from "@/lib/hooks/api";
import {GetProduct, SaveProduct} from "@/models/product/scheme";
import Modal, {ModalRef} from "@/components/complex/modal/base";
import {use, useEffect, useRef} from "react";
import {redirect} from "next/navigation";
import utils from "@/lib/functions/form";

export default function ({params}: {params: Promise<{slug: string}>}) {

  const slug = use(params).slug;
  const productId = Number(slug.split('-').pop())

  const response = useFetch<GetProduct>(a_router.get.product(productId))
  const modalRef = useRef<ModalRef>(null)

  const updateProduct = usePatch<GetProduct, Partial<SaveProduct>, GetProduct>(
    a_router.patch.product(productId), [a_router.patch.product(productId), undefined],
    {
      onSuccess: () => modalRef.current?.open(
      'Вы успешно обновили объявление', 200
      ),
      onError: utils.setModalError(modalRef)
    }
  )

  const addImage = usePost<GetProduct, {images: string[]}, {images: string[]}>(
    a_router.create.productImage(productId),
    [a_router.patch.product(productId), undefined],
    {onError: utils.setModalError(modalRef)},
    (old, new_) => (
      {...old, images: [...(old?.images || []), ...new_.images]} as GetProduct
    ), "update"
  )
  const deleteImage = useDelete<GetProduct, string, {images: string[]}>(
    a_router.delete.productImage(productId),
    [a_router.patch.product(productId), undefined],
    {onError: utils.setModalError(modalRef)},
    (old, new_) => {
      let newImages = [...(old?.images || [])].filter(image => !image.includes(new_))
      return {...old, images: newImages} as GetProduct
    }, "update"
  );

  useEffect(() => {
    if (response.isError) modalRef.current?.open(
      'Объявление не найдено. Перенаправляем на страницу с вашими объявлениями', 400
    )
  }, [response.status])

  return (
    <div className="flex-grow-1">
      <FormAd
        upload={{
          onRemove: (value) => deleteImage.mutate(value),
          onAdd: (...images) => addImage.mutate({images: images})
        }}
        productId={productId}
        onSubmit={(form) => {
          if (!response.data) return;
          const prev = response.data;
          const data = {...form} as Partial<SaveProduct>
          delete data.images
          delete data.detail_type_id
          delete data.car_gen_id

          const baseFields = Object.fromEntries(Object.entries(data).filter(
            ([key, value]) => key in form && prev[key as keyof GetProduct] != value
          )) as Partial<SaveProduct>

          const cleanData = {
            ...baseFields,
            ...(
              form.detail_type_id != prev.detail_type.id && {detail_type_id: form.detail_type_id}
            ),
            ...(
              form.car_gen_id != prev.car_gen.id && {car_gen_id: form.car_gen_id}
            )
          } as Partial<SaveProduct>
          if (Object.entries(cleanData).length > 0) updateProduct.mutate(cleanData);
        }} />
      <Modal
        ref={modalRef}
        onClose={() => {
          if (!response.data) redirect(m_router.viewAd);
        }}
      />
    </div>
  )
}