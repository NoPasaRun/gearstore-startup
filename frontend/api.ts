import axios from 'axios'
import {
  CLIENT_API_URL,
  SERVER_API_URL,
  MAIN_ROUTES as m_router
} from "@/constants";
import {redirect} from "next/navigation";
import utils from "@/lib/functions/string";

const transformers = axios.defaults.transformResponse;

const api = axios.create({
  baseURL: typeof window === 'undefined' ? SERVER_API_URL : CLIENT_API_URL || '/',
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'Accept-Language': 'ru'
  },
  withCredentials: true,
  transformResponse: [
    ...(Array.isArray(transformers) ? transformers : []),
    utils.normalizeJSON
  ]
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') redirect(m_router.signIn);
    } else if (error.response?.status === 404) {
      if (typeof window !== 'undefined') redirect("/")
    }

    if (error.response?.status >= 500) {
      console.error('Server error:', error.response.data)
    }

    return Promise.reject(error)
  }
)

export default api