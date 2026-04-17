'use client'
import {ArrayNode} from "@/lib/types/data";
import {useState} from "react";

interface SelectNodeProps {
    id: number;
    parentKey: string;
    title: string;
    callback: (arg0: number, arg1: string) => void;
    data: Array<ArrayNode>;
    depth: number;
    allowSelect: boolean;
}

const SelectNode = (props: SelectNodeProps) => {
    const {id, title, data, callback, depth, parentKey, allowSelect} = props;
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <li>
            <div className="flex items-center cursor-pointer">
                <span
                    onClick={() => (allowSelect && callback(id, title))}
                    className="p-[10px] w-full hover:bg-white hover:text-orange duration-200 rounded-[10px]">
                    {title}
                </span>
                {
                    data[1] && (
                        <span
                            onClick={() => setIsExpanded(!isExpanded)}
                            className={`flex-center circle expand mr-[2%] ${isExpanded && 'text-red border-red'}`}
                            style={{ width: (4 - depth) * 10 + 'px'}}>
                            <span className="translate-y-[-5%]">{isExpanded ? '-' : '+'}</span>
                        </span>
                    )
                }
            </div>
            {
                isExpanded && <ul className="flex flex-col">
                    {data.map(([[id, title], data], index) => (
                        <SelectNode
                            key={`${parentKey}-${index}`}
                            parentKey={`${parentKey}-${index}`}
                            id={Number(id)}
                            callback={callback}
                            data={data}
                            title={title}
                            depth={depth + 1}
                            allowSelect={allowSelect || !data.length}
                        />
                    ))}
                </ul>
            }
        </li>
    )
}
export default SelectNode;