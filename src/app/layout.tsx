import type { Metadata } from "next";
import { Inter, Merriweather } from "next/font/google";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";

const merriweather = Merriweather({
    variable: "--font-principal",
    subsets: ["latin"],
    weight: ["400", "700"],
});

const inter = Inter({
    variable: "--font-secundaria",
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
    title: "Surveillance Facture",
    description: "Sistema de auditoria e conferência fiscal",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="pt-BR"
            className={`${merriweather.variable} ${inter.variable}`}
        >
            <body>{children}</body>
        </html>
    );
}