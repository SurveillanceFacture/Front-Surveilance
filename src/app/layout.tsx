
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";
import { UserProvider } from "@/contexts/UserContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { CorrecaoProvider } from "@/contexts/CorrecaoContext";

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
    children: ReactNode;
}>) {
    return (
        <html
            lang="pt-BR"
            className={`${geistSans.variable} ${geistMono.variable}`}
        >
            <body>
                <AuthProvider>
                    <UserProvider>
                        <CorrecaoProvider>
                            {children}
                        </CorrecaoProvider>
                    </UserProvider>
                </AuthProvider>
            </body>
        </html>
    );
}
