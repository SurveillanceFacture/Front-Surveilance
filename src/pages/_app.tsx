import "@/styles/globals.css";
import type { AppProps } from "next/app";
import { Merriweather } from "next/font/google";


const merriweather = Merriweather({
  variable: "--font-principal",
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin"],
});

export default function App({ Component, pageProps }: AppProps) {
  return (
    <main className={merriweather.variable}>
      <Component {...pageProps} />
    </main>
  )
}