"use client";

import { useEffect } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";
import ListagemEmpresa from "./empresas";
import ListagemRepresentante from "./representantes";
import { Upload } from "./uploadsxml";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    useEffect(() => {
        import("bootstrap").catch(console.error);
    }, []);

    return (
        <html
            lang="pt-BR"
            className={`${geistSans.variable} ${geistMono.variable}`}
        >
        <body>
                       <Upload/>
        </body>
        </html>
    );
}
