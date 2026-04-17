'use client'
import {forwardRef, ReactNode, useEffect, useImperativeHandle, useState} from "react";
import {UndefinedString} from "@/lib/types/data";
import styles from './base.module.css'
import {createPortal} from "react-dom";

export interface ModalRef {
  open: (message: string, status?: number, title?: string) => void
  close: () => void
  data: UndefinedString
  reset: () => void
}

export interface ModalProps {
    iconBefore?: ReactNode;
    duration?: number;
    children?: ReactNode;
    onClose?: () => any;
    onOpen?: () => any;
}


const Modal = forwardRef<ModalRef, ModalProps>((props, ref) => {

    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);

    const {
      iconBefore, duration, children, onClose, onOpen
    } = {...{duration: 200}, ...props};
    const [isOpen, setIsOpen] = useState(false)
    const [isClosing, setIsClosing] = useState(false);
    const [message, setMessage] = useState('');
    const [title, setTitle] = useState<string>('');

    useImperativeHandle(ref, () => ({
      open: (message, status, title) => {
        if (onOpen && onOpen() === undefined) return closeHandler();
        setMessage(message);
        setIsOpen(true);
        if (title !== undefined) return setTitle(title);
        if (status === undefined) return setTitle('Произошла ошибка');
        if (status.toString().startsWith('2')) {
            setTitle('Запрос обработан успешно!')
        } else if (status.toString().startsWith('3')) {
            setTitle('Перенаправление запроса')
        } else if (status.toString().startsWith('4')) {
            setTitle('Ошибка заполнения данных')
        } else {
            setTitle('Ошибка на сервере( Извините')
        }
      },
      close: closeHandler,
      data: new UndefinedString(),
      reset: () => {}
    }))

    function closeHandler() {
      setIsClosing(true)
      setIsOpen(false)
      setTimeout(() => {
        setIsClosing(false)
        onClose?.()
      }, duration)
    }

    if (!mounted) return;

    return createPortal(
      <div className={`fixed translate-x-[0] size-full top-[0] left-[0] flex-center ${isOpen || isClosing ? 'z-top' : 'z-under'}`}>
        <div
          className={`absolute bg-black size-full opacity-0 ${isOpen && 'opacity-15'} duration-${duration}`}
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            isOpen && closeHandler()
          }}>
        </div>
        <div
          className={`${styles.modal__container} duration-${duration} ${isOpen && '!scale-[1]'}`}>
          <span className="flex justify-between">
            <div className="flex items-center gap-[10px]">
              {iconBefore}
              <h3 className={`${styles.modal__title}`}>{title}</h3>
            </div>
            <span
              className="btn-primary btn-secondary py-[2px] px-[15px] rounded-[10px] h-fit"
              onClick={closeHandler}>
              закрыть
            </span>
          </span>
          {children}
          <span className="px-[20px] text-center mx-auto">{message}</span>
        </div>
      </div>, document.body
    )
})
Modal.displayName = 'Modal';
export default Modal;