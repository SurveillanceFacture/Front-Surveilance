"use client"
import { useState, type ReactNode } from "react";
import AppSidebar from "@/components/sidebar/AppSidebar";
import AppHeader from "@/components/header/AppHeader";
import { UserProvider } from "@/contexts/UserContext";
import Conta from "../conta/conta";
import styles from "./DefaultLayout.module.css"
import AuthGuard from "@/components/auth/AuthGuard";

type PageShellProps = {
    children: ReactNode;
};

export default function DefaultLayout({ children }: PageShellProps) {
    const [contaAberta, setContaAberta] = useState(false);
    return (
        <UserProvider>
            <div style={{ minHeight: "100vh" }}>
                <AppSidebar onAbrirConta={() => setContaAberta(true)} />

                <div
                    className={styles.conteudoPrincipal}
                >
                    <AppHeader />

                    <AuthGuard>
                        {children}
                    </AuthGuard>
                </div>
            </div>
            {contaAberta && (
                <Conta onFechar={() => setContaAberta(false)} />
            )}
        </UserProvider>
    );
}
