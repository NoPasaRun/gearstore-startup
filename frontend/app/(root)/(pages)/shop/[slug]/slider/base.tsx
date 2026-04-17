'use client'


import {useState} from "react";

export default function Slider({images}: {images: string[]}) {

  const imageBlur = "before:bg-[image:var(--image-url)] before:absolute before:size-full before:z-[-1] before:blur-[15px] before:bg-center before:bg-no-repeat before:bg-cover"
  const [current, setCurrent] = useState(0)

  return (
    <div className="flex-1 flex flex-col gap-[10px] z-low">
      <div className="relative overflow-x-hidden rounded-[25px] min-h-[300px]">
        <div className="absolute h-full flex duration-500"
             style={{width: images.length * 100 + "%", left: -100 * current + "%"}}>
          {
            images.map((image, i) => (
              <div
                key={i}
                className={`relative flex-grow-1 bg-contain bg-center bg-no-repeat bg-[image:var(--image-url)] ${imageBlur}`}
                // @ts-ignore
                style={{'--image-url': `url(${image})`}}>
              </div>
            ))
          }
        </div>
        <div className="absolute flex w-full h-full justify-between items-center px-[5%]">
        <span
          onClick={() => setCurrent(prev => (prev ? (prev - 1) : images.length - 1))}
          className="rounded-full p-[15px] bg-grey flex cursor-pointer border-[2px] border-dark-grey z-low">
          <span className="arrow rotate-[-135deg] w-[20px] translate-x-[25%]"></span>
        </span>
          <span
            onClick={() => setCurrent(prev => ((prev + 1) % images.length))}
            className="rounded-full p-[15px] bg-grey flex cursor-pointer border-[2px] border-dark-grey z-low">
          <span className="arrow rotate-[45deg] w-[20px] translate-x-[-25%]"></span>
        </span>
        </div>
        <span className="absolute bottom-[5%] left-[5%] text-white bg-dark-grey rounded-[5px] py-[2px] px-[5px]">
          {current + 1} / {images.length}
        </span>
      </div>
      <div className="flex w-fit mx-auto gap-[10px]">
        {
          images.map((image, i) => (
            <div
              onClick={() => setCurrent(i)}
              key={i}
              className={`bg-[image:var(--image-url)] bg-center bg-cover cursor-pointer w-[50px] aspect-square rounded-[15px] border-orange ${current === i && 'border-[2px]'}`}
              // @ts-ignore
              style={{'--image-url': `url(${image})`}}>

            </div>
          ))
        }
      </div>
    </div>
  )
}