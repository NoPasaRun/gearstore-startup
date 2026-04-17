'use client'
import NextImage from 'next/image';
import {DEFAULT_PRODUCT_IMAGE} from "@/constants";


export default function Image({src, alt, className}: {src?: string, alt: string, className: string}) {

    return (
        <div
          className={`relative aspect-square h-[150px] ${className}`}>
            <NextImage
                className={'object-cover rounded-[15px]'}
                src={DEFAULT_PRODUCT_IMAGE} alt={alt}
                priority fill
            />
            {
                src && (
                   <NextImage
                        className={'object-cover rounded-[15px]'}
                        alt={alt} src={src}
                        priority fill unoptimized
                        onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = "none"
                        }}
                    />
                )
            }
            <div className="absolute shadow-overlay w-full h-full rounded-[15px] top-[0]"/>
        </div>
    )
}