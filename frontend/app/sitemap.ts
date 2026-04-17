import type { MetadataRoute } from 'next'
import {serverFetch} from "@/lib/functions/server";
import {
  STATIC_ROUTES,
  LEGAL_ROUTES,
  API_ROUTES as a_router,
  MAIN_ROUTES as m_router,
  BASE_URL
} from "@/constants";

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {

  const static_urls = Object.values(STATIC_ROUTES).map(
    route => ({
      url: BASE_URL + route,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8
    })
  ) as MetadataRoute.Sitemap

  const legal_urls = Object.values(LEGAL_ROUTES).map(
    route => ({
      url: BASE_URL + route,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.9
    })
  ) as MetadataRoute.Sitemap

  const client = await serverFetch<string[]>(a_router.list.slug)
  const slugs = client.getQueryData<string[]>([a_router.list.slug, undefined])

  const product_urls = (slugs ?? []).map(slug => ({
    url: BASE_URL + m_router.viewProduct(slug),
    lastModified: new Date(),
    changeFrequency: "hourly",
    priority: 0.7
  })) as MetadataRoute.Sitemap

  return [
    {
      url: BASE_URL + "/",
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    ...legal_urls,
    ...static_urls,
    ...product_urls
  ]
}