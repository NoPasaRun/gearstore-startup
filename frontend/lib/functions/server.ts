'use server'
import {cookies} from "next/headers";
import {QueryClient} from "@tanstack/react-query";
import {fetcher} from "@/lib/hooks/api";
import {QueryKeyT} from "@/lib/types/data";
import {redirect} from "next/navigation";
import {MAIN_ROUTES as m_router} from "@/constants";


export const serverFetch = async <T>(
	url: string,
  params?: object
) => {
	const query = new QueryClient();
  const queryKey: QueryKeyT = [url, params];

  const cookieHeader = (await cookies())
    .getAll()
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join('; ');

  await query.prefetchQuery({
    queryKey,
    queryFn: () => fetcher<T>(
			{
				queryKey,
				headers: { Cookie: cookieHeader }
			}
		),
  });

  return query;
}

export const getProfileId = async () => {
  const cookiesStore = await cookies()
  return Number(
    cookiesStore.get('profile_id')?.value
  ) || null;
}

export const getProfileIdOrRedirect = async () => {
  const profileId = await getProfileId();
  if (profileId === null) {
    redirect(m_router.signIn)
  }
  return profileId;
}

export async function logout() {
  'use server'
  const cookiesStore = await cookies();
  cookiesStore.delete('session_id')
  cookiesStore.delete('profile_id')
}