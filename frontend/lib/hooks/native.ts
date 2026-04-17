import {useState, useEffect} from "react";

export const useDebounce = <T>(value: T, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

export const useAllEffect = (callback: () => void, deps: any[]) => {
  const [currentDeps, setCurrentDeps] = useState(deps);
  useEffect(() => {
    setCurrentDeps(prev => {
      if (prev.every((dep, i) => dep !== deps[i])) return deps;
      return prev;
    });
  }, [deps])
  useEffect(callback, currentDeps)
}