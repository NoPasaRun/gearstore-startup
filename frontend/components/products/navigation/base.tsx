'use client'

import {useEffect, useState} from "react";
import useQueryParams from "@/lib/hooks/query";
import {FilterProduct} from "@/models/product/scheme";

interface NavigationProps {
    totalPages: number
    middleCount?: number
}

const defaultProps = {
    middleCount: 3
} satisfies Partial<NavigationProps>;

const Navigation = (props: NavigationProps) => {

    const {totalPages, middleCount}
    = {...defaultProps, ...props} as Omit<NavigationProps, keyof typeof defaultProps> & typeof defaultProps;
    const [numbers, setNumbers] = useState<(number | undefined)[]>([]);
    const [filters, setFilters] = useQueryParams<Partial<FilterProduct>>()

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setNumbers(() => {
            // eslint-disable-next-line prefer-const
            let [add, before, after] = [
                0, [1, undefined], [undefined, totalPages]
            ]
            if (totalPages - 1 <= middleCount) return Array.from(
                {length: totalPages}, (_, i) => i + 1
            )
            let numbers = Array.from(
                {length: middleCount},
                (_, i) => (filters.page || 1) - Math.floor(middleCount / 2) + i
            )
            if (numbers[0] <= 1) add = 2 - numbers[0]
            if (numbers[numbers.length - 1] >= totalPages) {
                add = totalPages - numbers[numbers.length - 1] - 1
            }
            numbers = numbers.map(val => val + add)
            if (numbers[0] - 1 == 1) before.pop()
            if (totalPages - numbers[numbers.length - 1] == 1) after.shift()
            return [...before, ...numbers, ...after]
        })
    }, [filters.page, middleCount, totalPages])

    return (
        <nav className="mx-auto">
            <ul className="flex justify-between items-end gap-[15px]">
                {
                    numbers.map((val, index) => (
                        val ? (
                            <li
                                key={index}
                                onClick={() => setFilters({page: val})}
                                className={`duration-200 cursor-pointer rounded-[5px] py-[5px] px-[10px] bg-grey hover:bg-dark-grey hover:text-white ${filters.page === val && '!bg-orange text-white'}`}>
                                {val}
                            </li>
                        ) : <span key={index}>...</span>
                    ))
                }
            </ul>
        </nav>
    )
}
export default Navigation;