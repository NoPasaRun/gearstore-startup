import {ArrayNode} from "@/lib/types/data";
import EyeClosedIcon from '@/public/icons/eye/close.svg';
import EyeOpenedIcon from '@/public/icons/eye/open.svg';
import ArrowIcon from '@/public/icons/arrow.svg';
import AtomIcon from '@/public/icons/atom.svg';
import CarIcon from '@/public/icons/car.svg';
import EmailIcon from '@/public/icons/email.svg';
import HomeIcon from '@/public/icons/home.svg';
import LogoIcon from '@/public/icons/logo.svg';
import FlatCarIcon from '@/public/icons/flat-car.svg';
import TelIcon from '@/public/icons/tel.svg';
import TriangleIcon from '@/public/icons/triangle.svg';
import WrenchIcon from '@/public/icons/wrench.svg';
import UserIcon from '@/public/icons/user.svg';
import FilterIcon from '@/public/icons/filter.svg';
import CrossIcon from '@/public/icons/cross.svg';
import PaperClipIcon from '@/public/icons/paperclip.svg';
import SendIcon from '@/public/icons/send.svg'
import BellIcon from '@/public/icons/bell.svg';


export const BASE_SCHEME = process.env.NEXT_PUBLIC_APP_DOMAIN ? "https" : "http"
export const BASE_URL = `${BASE_SCHEME}://${process.env.NEXT_PUBLIC_APP_DOMAIN || 'localhost'}`;
export const CLIENT_API_URL = BASE_URL + '/api';
export const SERVER_API_URL = `http://backend:8000/api`

export const LEGAL_ROUTES = {
    mailing: '/agreement/mailing',
    policy: '/policy',
    sellers_rules: '/rules/sellers',
    buyers_rules: '/rules/buyers',
    license: '/agreement/license',
    personal: '/agreement/personal'
}

export const STATIC_ROUTES = {
    signIn: '/sign-in',
    dropPass: '/drop-pass',
    signCompany: '/sign-company',
    signUp: '/sign-up',
    shop: '/shop',
    license: '/license',
    createAd: '/ad/create',
    viewAd: '/ad/view',
}

export const MAIN_ROUTES = {
    ...STATIC_ROUTES,
    editAd: (slug: string) => `/ad/edit/${slug}`,
    viewProduct: (slug: string) => `/shop/${slug}`,
    chat: (profile_id: number, product_id?: number | null) =>
      `/room?chat_id=${profile_id}&product_id=${product_id || ''}`,
}

export const API_ROUTES = {
    auth: {
        logout: '/auth/logout/',
        signUp: '/profile/',
        signIn: '/auth/login/',
        sms: '/auth/send-sms/',
        confirm: '/auth/confirm-phone/',
    },
    list: {
        product: '/product/list/',
        my: {product: '/product/my/'},
        brand: '/car/brand/list/',
        location: '/location/list/',
        type: '/type/list/',
        model: (brand_id?: number) => `/car/brand/${brand_id}/model/list/`,
        gen: (model_id?: number) => `/car/model/${model_id}/gen/list/`,
        message: (chat_id: number) => `/chat/room/${chat_id}/`,
        room: `/chat/room/`,
        slug: `/product/slug/`,
        notification: `/notification/`
    },
    get: {
        profile: '/profile/',
        product: (product_id?: number) => `/product/${product_id}/`
    },
    create: {
        product: '/product/',
        business: '/profile/business/',
        productImage: (product_id: number) => `/product/image/${product_id}/`,
        complaint: (product_id: number) => `/product/complaint/${product_id}/`,
        message: (chat_id: number) => `/chat/room/${chat_id}/`,
        block: (profile_id: number) => `/chat/block/${profile_id}/`
    },
    delete: {
        productImage: (product_id: number) => `/product/image/${product_id}/`,
        product: (product_id: number) => `/product/${product_id}/`,
        block: (profile_id: number) => `/chat/block/${profile_id}/`,
        notification: (notification_id: number) => `/notification/${notification_id}/`
    },
    patch: {
        product: (product_id: number) => `/product/${product_id}/`,
        business: `/profile/business/`,
    },
    ws: {
        chat: '/ws/chat/',
        notify: '/ws/notify/'
    }
}

export const WEBSOCKET_UMOUNT_CLOSE_COSE = 3228

export const SORTINGS = [
        [[0, "Дешевле"], []],
        [[1, "Дороже"], []],
        [[2, "Новые объявления"], []],
        [[3, "Старые объявления"], []],
        [[4, "Популярные"], []],
        [[5, "Не популярные"], []]
] as ArrayNode[]

export const PRODUCTS_PER_PAGE = 24;
export const DEFAULT_PRODUCT_IMAGE = '/images/product.jpg'

export const ICONS = {
    eyeClosed: EyeClosedIcon,
    eyeOpened: EyeOpenedIcon,
    atom: AtomIcon,
    car: CarIcon,
    email: EmailIcon,
    home: HomeIcon,
    arrow: ArrowIcon,
    tel: TelIcon,
    triangle: TriangleIcon,
    wrench: WrenchIcon,
    logo: LogoIcon,
    user: UserIcon,
    filter: FilterIcon,
    cross: CrossIcon,
    paperClip: PaperClipIcon,
    send: SendIcon,
    bell: BellIcon,
    flat_car: FlatCarIcon
} as const;

export const EMAIL_VALIDATOR = '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$'
export const PASSWORD_VALIDATOR = '^(?=.*[A-Za-zА-Яа-яЁё])(?=.*\\d)'
