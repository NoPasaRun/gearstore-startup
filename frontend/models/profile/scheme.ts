export interface CreateProfile {
    name: string
    city: number
    email: string
    password: string
    jwt_token: string
}

export interface GetProfile {
  email: string
  is_phone_visible: boolean
  city_id: number
  name: string
  phone: string
  business_profile: GetBusiness
  id: number
}

export interface GetRemoteProfile {
  city: {id: number; name: string}
  business_profile?: GetBusiness
  name: string
  phone?: string
  id: number
}

export interface PatchProfile {
  is_phone_visible: boolean
  city_id: number
  name: string
  jwt_token: string
}

export interface GetBusiness {
  ogrn: string
  inn: string
  legal_address: string
  company_name: string
}