import { MAIN_ROUTES as router } from "@/constants";
import { ListProduct } from "@/models/product/scheme";
import Image from "./image/base";
import { ReactNode } from "react";
import Link from "next/link";
import { formatSmartDate } from "@/lib/functions/date";

interface CardProps {
    children?: ReactNode;
    product?: ListProduct;
    minWidth?: number;
    isContainer?: boolean;
    breakpoint?: "xxs" | "xs";
}

const Card = ({
    children,
    product,
    isContainer = false,
    minWidth = 300,
    breakpoint = "xxs",
}: CardProps) => {
    const bpClass =
        breakpoint === "xxs"
            ? "@min-[480px]:flex-row"
            : "@min-[640px]:flex-row";
    const containerStyle =
        "rounded-[15px] border-r-[2px] border-b-[2px] border-grey flex justify-between flex-col gap-[17px] size-full max-w-full";
    return product ? (
        <div className={`${isContainer && "@container"}`}>
            <Link
                draggable={false}
                className={`${containerStyle} ${bpClass}`}
                style={{ minWidth: `${minWidth}px` }}
                href={router.viewProduct(product.slug)}
            >
                <div className="relative">
                    <Image
                        src={product.images?.[0]}
                        alt={"Product image"}
                        className={
                            breakpoint === "xxs"
                                ? "@max-[480px]:w-full @min-[480px]:h-[300px]"
                                : "@max-[640px]:w-full @min-[640px]:h-[300px]"
                        }
                    />
                    <span className="py-[3px] px-[7px] text-white bg-orange rounded-[10px] text-center absolute bottom-[0] right-[0]">
                        {product.condition ? "Новое" : "Старое"}
                    </span>
                </div>

                <div className="flex flex-col gap-[10px] p-[10px]">
                    <div className="flex justify-between px-[10px]">
                        <span className={`mb-auto font-[500] text-[1.4rem]`}>
                            {product.price} р.
                        </span>
                    </div>

                    <span
                        className={`mb-auto font-[400] text-[1.3rem] pl-[12px] pt-[6px] leading-[1.6rem]`}
                    >
                        {product.title}
                    </span>

                    <span className="pl-[12px] text-dark-grey">
                        {formatSmartDate(product.created_at)}
                    </span>

                    <p className="before:pl-[5%] text-center text-[1.11rem] mt-[8px]">
                        <span className="main-link w-max inline-block">
                            <span className="mr-[20px]">Подробнее</span>
                            <span className="rotate-45 translate-y-[0.1em]">
                                <span className="relative arrow w-[0.5em] border-t-2 border-r-2 rounded-none">
                                    <span className="bg-orange w-[16px] absolute h-[2px] right-[0] -rotate-45 origin-right top-[-1.5px] "></span>
                                </span>
                            </span>
                        </span>
                    </p>
                </div>
                {children}
            </Link>
        </div>
    ) : (
        <div className="size-full aspect-[1/1.618] rounded-[15px] border-r-2 border-b-2 border-grey p-[20px] animate-shimmer"></div>
    );
};
export default Card;
