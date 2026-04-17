import {QueryClient} from "@tanstack/react-query";
import {QueryKeyT, Strategy} from "@/lib/types/data";

export const setQueryData = <Save>(queryClient: QueryClient, key: QueryKeyT, data: any, strategy: Strategy) => {

  if (strategy === "set") {
		queryClient.setQueryData<Save>(
			key, (_) => data
		)
	} else if (strategy === "update") {
		queryClient.setQueryData<Save>(
			key, (old) => ({...old, ...data})
		)
	} else if (strategy === "reset") {
		queryClient.setQueryData<Save>(key, (old) => old)
		void queryClient.invalidateQueries({queryKey: key})
	} else if (strategy === "pop&push") {
    queryClient.setQueryData<Save>(key, (old) => (
      Array.isArray(old) ? [...old.slice(0, -1), data] as Save : [data] as Save
    ))
  } else if (strategy === 'pop') {
		queryClient.setQueryData<Save>(key, (old) => (
      Array.isArray(old) ? old.slice(0, -1) as Save : [data] as Save
    ))
	} else if (strategy === "push") {
		queryClient.setQueryData<Save>(key, (old) => (
      Array.isArray(old) ? [...old, data] as Save : [data] as Save
    ))
	}
}
