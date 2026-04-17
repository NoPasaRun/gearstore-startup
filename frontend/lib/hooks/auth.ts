import {useRouter} from "next/navigation";
import {useEffect} from "react";
import {logout} from "@/lib/functions/server";
import {MAIN_ROUTES as m_router} from "@/constants";

export default function useAuthListener() {
  const router = useRouter()

  useEffect(() => {
    const handleUnauthorized = async () => {
      await logout();
      router.push(m_router.signIn)
    };

    window.addEventListener('unauthorized', handleUnauthorized);
    return () => window.removeEventListener('unauthorized', handleUnauthorized);
  }, []);

  return null;
}