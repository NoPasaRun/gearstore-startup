import api from "@/api";
import {useEffect, useRef} from "react";
import {Response} from '@/lib/types/data'
import {WEBSOCKET_UMOUNT_CLOSE_COSE} from "@/constants";

export const useWebsocket = <Receive>(
	url: string,
	options?: {
		onSettled?: (data: Response<Receive>) => void,
		onError?: (data: Response<Receive>) => void,
		onSuccess?: (data: Response<Receive>) => void
	},
	timeout: number = 3000,
	retries: number = 5
) => {
	const wsUrl = api.defaults.baseURL?.replace('http', 'ws') || ''
	const socket = useRef<WebSocket>(undefined);
	const task = useRef<any | undefined>(undefined)
	const spentRetries = useRef<number>(0)

	const reconnect = () => {
		if (task.current) clearTimeout(task.current);
		task.current = setTimeout(connect, timeout);
	}

	const connect = () => {
		socket.current = new WebSocket(wsUrl + url);

		socket.current.onmessage = (event) => {
			const response = (JSON.parse(event.data) as Response<Receive>);
			options?.onSettled?.(response)
			const isSuccess = Math.floor(response.status_code / 100) === 2;
			if (isSuccess) {
				options?.onSuccess?.(response)
			} else {
				options?.onError?.(response)
			}
		};

		socket.current.onopen = () => {
			spentRetries.current = 0;
		}

		socket.current.onerror = () => {
			if (++spentRetries.current < retries) reconnect()
		}

		socket.current.onclose = (event) => {
			if (event.code === WEBSOCKET_UMOUNT_CLOSE_COSE) reconnect();
		}
	}

	useEffect(() => {
		connect()
		return () => socket.current && socket.current.close(
			WEBSOCKET_UMOUNT_CLOSE_COSE
		);
	}, []);
}