import {
	useMutation,
	UseMutationOptions,
	useQuery,
	useQueryClient,
	UseQueryOptions,
} from '@tanstack/react-query'
import { AxiosError, AxiosResponse } from 'axios'
import api from '@/api'
import {Error as DataError, QueryKeyT, Strategy} from "@/lib/types/data";
import {setQueryData} from "@/lib/functions/client";

export const fetcher = async <T>({
	queryKey, pageParam, headers
}: {
	queryKey: QueryKeyT;
	pageParam?: number;
	headers?: object;
}): Promise<T> => {
	const [url, params] = queryKey
	let res;
	try {
		res = await api.get<T>(url, { params: { ...params, pageParam }, headers: headers })
	} catch (error) {
		console.error(error)
		throw error
	}
	return res.data
}

export const usePrefetch = <T>(url: string | null, params?: object) => {
	const queryClient = useQueryClient()
	return {
		start: () => {
		  if (!url) return

		  void queryClient.prefetchQuery<T, AxiosError, T, QueryKeyT>({
			queryKey: [url, params],
			queryFn: () => fetcher({ queryKey: [url, params] as QueryKeyT })
		  })
		},

		startAndWait: async () => {
		  if (!url) return
		  await queryClient.prefetchQuery<T, AxiosError, T, QueryKeyT>({
			queryKey: [url, params],
			queryFn: () => fetcher({ queryKey: [url, params] as QueryKeyT }),
		  })
		},
  	}
}

export const useFetch = <T>(
	url: string | null,
	params?: object,
	config?: Omit<UseQueryOptions<T, AxiosError<DataError>, T, QueryKeyT>, 'queryKey'>,
) => {
	return useQuery<T, AxiosError<DataError>, T, QueryKeyT>({
		queryKey: [url!, params],
		queryFn: ({ queryKey }) => fetcher({ queryKey }),
		enabled: !!url,
		...config,
	})
}

export const useGenericMutation = <Save, Pass, Receive>(
	func: (data: Pass) => Promise<AxiosResponse<Receive>>,
	key: QueryKeyT,
	strategy: Strategy,
	options?: UseMutationOptions<AxiosResponse<Receive>, AxiosError<DataError>, Pass, Save | undefined>,
	onMutate?: (old: Save | undefined, new_: Pass) => Save | undefined,
) => {
	const queryClient = useQueryClient();

	return useMutation<AxiosResponse<Receive>, AxiosError<DataError>, Pass, Save | undefined>({
		mutationFn: func,
		onMutate: async (variables: Pass): Promise<Save | undefined> => {
      await queryClient.cancelQueries({ queryKey: key });
      const previousData = queryClient.getQueryData<Save>(key);
			onMutate && queryClient.setQueryData<Save>(
				key, (old) => onMutate(old, variables)
			)
      return previousData;
		},
		...options,
		onError: (error, variables, result, context) => {
			queryClient.setQueryData<Save>(key, result);
      options?.onError?.(error, variables, result, context);
		},
		onSettled: (response, error, variables, result, context) => {
			options?.onSettled?.(response, error, variables, result, context)
		},
		onSuccess: (response, variables, result, context) => {
			setQueryData<Save>(queryClient, key, response.data, strategy)
      options?.onSuccess?.(response, variables, result, context);
		}
	})
}

export const usePost = <Save, Pass, Receive>(
	url: string,
	key?: QueryKeyT,
	options?: UseMutationOptions<AxiosResponse<Receive>, AxiosError<DataError>, Pass, Save | undefined>,
	onMutate?: (old: Save | undefined, new_: Pass) => Save | undefined,
	strategy: Strategy = "set"
) => {
	return useGenericMutation<Save, Pass, Receive>(
		data => api.post<Receive>(url, data),
		key || [url, undefined],
		strategy,
		options,
		onMutate
	)
}

export const useDelete = <Save, Pass, Receive>(
	url: string,
	key?: QueryKeyT,
	options?: UseMutationOptions<AxiosResponse<Receive>, AxiosError<DataError>, Pass, Save | undefined>,
	onMutate?: (old: Save | undefined, new_: Pass) => Save | undefined,
	strategy: Strategy = "reset"
) => {
	return useGenericMutation<Save, Pass, Receive>(
		data => api.delete<Receive>(url, {data: data}),
		key || [url, undefined],
		strategy,
		options,
		onMutate
	)
}

export const usePatch = <Save, Pass, Receive>(
	url: string,
	key?: QueryKeyT,
	options?: UseMutationOptions<AxiosResponse<Receive>, AxiosError<DataError>, Pass, Save | undefined>,
	onMutate?: (old: Save | undefined, new_: Pass) => Save | undefined,
	strategy: Strategy = "update"
) => {
	return useGenericMutation<Save, Pass, Receive>(
		data => api.patch<Receive>(url, data),
		key || [url, undefined],
		strategy,
		options,
		onMutate
	)
}