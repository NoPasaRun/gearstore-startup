import {ObjectNode, ArrayNode} from "@/lib/types/data";

function asTreeArray(data: ObjectNode[], key?: string): ArrayNode[] {
    return data.map(row => {
        if (!key) return [[row.id, row.name], []];
        return [[row.id, row.name], asTreeArray(row[key] || [], key)]
    })
}

const flatTree = (tree: ArrayNode[], keep_parents: boolean = true) => {
    if (tree.length === 0) return tree;
    function proceedNode(node: ArrayNode): ArrayNode[] {
        const [[id, name], children] = node;
        return [
            ...(keep_parents || !children.length ? [[[id, name], []] as ArrayNode] : []),
            ...children.map(proceedNode).flat()
        ];
    }
    const proceedTree = tree.map(proceedNode);
    return proceedTree.reduce((prevNode, node) => [...prevNode, ...node]);
}

function asQueryModel<T>(params: Record<string, number | string | null>): T {
  return Object.fromEntries(
    Object.entries(params).map(([key, value]) => (
      [key, value === null ? value : (Number.isNaN(Number(value)) ? value : Number(value))]
    ))
  ) as T;
}

const enumerate = (variants: string[]): [number, string][] => (
    Array.from({length: variants.length}, (_, i) => [i, variants[i]])
)

const transpose = <T>(arr: T[][]) => arr.map(
  (col, i) => arr.map((row) => row[i])
)

const utils = {asTreeArray, flatTree, enumerate, asQueryModel, transpose};
export default utils;