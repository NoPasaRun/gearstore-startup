'use client'
import {useEffect, useState} from "react";

export default function Anchor() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const toggleVisibility = () => setIsVisible(window.scrollY > 300)

    window.addEventListener('scroll', toggleVisibility)
    return () => window.removeEventListener('scroll', toggleVisibility)
  }, [])

  if (!isVisible) return null

  return (
    <div
      onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}
      className="fixed bottom-[5%] right-[5%] circle bg-orange cursor-pointer flex-center w-[48px] text-white opacity-80">
      <span className="arrow rotate-[-45deg] translate-x-[1px] translate-y-[2px]"></span>
    </div>
  )
}