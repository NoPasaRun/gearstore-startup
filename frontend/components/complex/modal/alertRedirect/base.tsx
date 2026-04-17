'use client'
import Modal, { ModalProps, ModalRef } from "@/components/complex/modal/base";
import { API_ROUTES as api_router } from "@/constants";
import { FormEvent, forwardRef, RefObject, useRef } from "react";
import { usePost } from "@/lib/hooks/api";
import utils from "@/lib/functions/form";
import Input from "@/components/simple/input/base";
import { InputRef } from "@/lib/types/props";
import formUtils from "@/lib/functions/form";

const ModalAlertRedirect = forwardRef<ModalRef, ModalProps>(
    (props, ref) => {

        const { ...modalProps } = { ...props }
        const alertRef = useRef<ModalRef>(null)

        return (
            <>
                <Modal
                    ref={ref}
                    {...modalProps}>
                    <div>
                        <span className="pl-[10px] mb-[20px]">
                            Для создания объявлений надо зарегистрироваться
                        </span>
                        <button className="btn-primary btn-secondary">Перейти</button>
                    </div>
                </Modal>
                <Modal ref={alertRef} />
            </>
        )
    })
ModalAlertRedirect.displayName = "ModalAlertRedirect";
export default ModalAlertRedirect;