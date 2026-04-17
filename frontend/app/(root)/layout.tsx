import '@/app/globals.css'
import Header from './header/base';
import Footer from "./footer/base";
import { Metadata } from "next";
import {ReactNode} from "react";
import Provider from "./provider";

export const metadata: Metadata = {
  title: 'ГирСтор',
  description: 'Здесь можно купить или продать деталь для своего авто',
  other: {
    "preload-images": "/images/*",
  },
  openGraph: {
    title: 'ГирСтор',
    description: 'Здесь можно купить или продать деталь для своего авто',
    url: 'https://gearstore.site',
    siteName: 'ГирСтор',
    images: [
      {
        url: 'https://gearstore.site/logo.jpg',
        width: 1200,
        height: 930,
        alt: 'ГирСтор',
      },
    ],
    locale: 'ru_RU',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'ГирСтор',
    description: 'Здесь можно купить или продать деталь для своего авто',
    images: ['https://gearstore.site/logo.jpg'],
  },
  icons: {
    icon: '/favicon.ico', // Путь к favicon
    shortcut: '/favicon.ico',
    apple: '/favicon.ico',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {

  return (
    <html lang="ru" className="text-[16px]">
    <body className="bg-gray-50 flex flex-col mx-auto min-h-screen">
      <Provider>
        <Header/>
        <main className="flex flex-grow-1">{children}</main>
        <Footer/>
      </Provider>
    </body>
    </html>
  );
}