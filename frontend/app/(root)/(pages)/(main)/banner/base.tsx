'use client'
import styles from './base.module.css'
import {RefObject, useEffect, useRef, useState} from "react";

export default function Banner() {
    const scroller: RefObject<HTMLDivElement | null> = useRef(null)
    const banner: RefObject<HTMLDivElement | null> = useRef(null)
    const lastX: RefObject<number | null> = useRef(null);
    const [bannerWidth, setBannerWidth] = useState(0);
    const [procent, setProcent] = useState<number>(50)

    function setSize() {
        if (banner.current === null) return;
        setBannerWidth(banner.current.getBoundingClientRect().width);
    }

    function setMoving(ev: MouseEvent | TouchEvent) {
        if ('touches' in ev) {
            lastX.current = ev.touches[0].pageX;
        } else {
            lastX.current = ev.clientX;
        }
    }

    function setStop() {
        lastX.current = null;
    }

    useEffect(() => {
        if (banner.current === null) return;
        setSize()
    }, [banner])


    useEffect(() => {
        if (scroller.current === null) return;
        if (banner.current === null) return;
        const scrollerNode = scroller.current;
        const bannerNode = banner.current;

        function updateProcent(ev: MouseEvent | TouchEvent) {
            if (banner.current === null) return;
            if (lastX.current === null) return;
            const currentX = lastX.current;
            setMoving(ev)

            const rect = banner.current.getBoundingClientRect();
            if (currentX + 1 < rect.left) {setProcent(-1); return;}
            if (currentX > rect.right) {setProcent(100); return;}

            setProcent(Math.round((currentX - rect.left) / rect.width * 100));
        }

        scrollerNode.addEventListener("mousedown", setMoving)
        bannerNode.addEventListener("mousedown", setMoving)
        window.addEventListener("mouseup", setStop)
        window.addEventListener("mousemove", updateProcent)
        scrollerNode.addEventListener("touchstart", setMoving)
        bannerNode.addEventListener("touchstart", setMoving)
        window.addEventListener("touchend", setStop)
        window.addEventListener("touchmove", updateProcent)
        window.addEventListener("resize", setSize)
        return () => {
            scrollerNode.removeEventListener("mousedown", setMoving)
            bannerNode.removeEventListener("mousedown", setMoving)
            window.removeEventListener("mouseup", setStop)
            window.removeEventListener("mousemove", updateProcent)
            scrollerNode.removeEventListener("touchstart", setMoving)
            bannerNode.removeEventListener("touchstart", setMoving)
            window.removeEventListener("touchend", setStop)
            window.removeEventListener("touchmove", updateProcent)
            window.removeEventListener("resize", setSize)
        }
    }, [scroller, banner, procent])

    return (
        <section
          ref={banner}
          className={`${styles.banner__container}`}>
            <img src="/images/new_car.jpg" alt="New car" className={`${styles.banner_image}`} draggable={false} loading={"eager"}/>
            <div className="h-full relative overflow-hidden" style={{width: procent + "%"}}>
                <img src="/images/old_car.jpg" alt="Old car" className={`${styles.banner_image}`} draggable={false} style={{ width: bannerWidth}} loading={"eager"}/>
            </div>
            <div
              ref={scroller}
              className={`absolute w-[4px] h-full bg-grey cursor-ew-resize top-[0]`}
              style={{left: procent + "%"}}>
                <span className="circle border-2 border-grey absolute w-[15px] bg-dark-grey top-[50%] translatey-[-7.5px] translate-x-[-5px]"></span>
            </div>
            <div className={`${styles.banner_text} left-[5%]`}>До</div>
            <div className={`${styles.banner_text} right-[5%]`}>После</div>
        </section>
    )
}