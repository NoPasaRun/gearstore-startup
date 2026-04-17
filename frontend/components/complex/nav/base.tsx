'use client'
import {ReactNode, useEffect, useRef, useState} from "react";

export interface NavProps {
  children?: ReactNode[];
  icon: ReactNode;
}


export default function Nav({children = [], icon}: NavProps) {

  const [isOpen, setIsOpen] = useState<boolean>(false)
  const buttonRef = useRef<HTMLSpanElement>(null)
  const containerRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    if (!buttonRef.current) return;
    if (!containerRef.current) return;
    const btn = buttonRef.current;
    const list = containerRef.current;

    const close = (e: MouseEvent) => {
      for (const el of [list, btn]) {
        if (e.target === el || el.contains(e.target as HTMLElement)) return;
      }
      setIsOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, []);

  return (
    <nav className="relative size-full">
      <span
        ref={buttonRef}
        className="circle size-min relative duration-200 group bg-grey p-[10px] aspect-square hover:bg-orange cursor-pointer"
        onClick={() => {
          setIsOpen(prev => !prev)}
        }>
        {icon}
      </span>
      <ul ref={containerRef}
          className={`origin-top-right duration-200 absolute w-max right-[0] bg-grey rounded-[15px] mt-[20px] ${!isOpen && 'scale-[0]'}`}>
        {
          children.map((child, key) => (
            <li
              onClick={(e) => {
                setIsOpen(false);
                (e.currentTarget.firstChild as HTMLElement)?.click();
              }}
              key={key}
              className={"duration-200 bg-grey px-[15px] py-[8px] hover:text-orange hover:bg-light-grey rounded-[15px] cursor-pointer flex"}>
              {child}
            </li>
          ))
        }
      </ul>
    </nav>
  )
}