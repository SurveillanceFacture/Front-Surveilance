
"use client";

import { useState, type ReactNode } from "react";

import AppSidebar from "@/components/sidebar/AppSidebar";
import AppHeader from "@/components/header/AppHeader";
import Conta from "../conta/conta";
import TrocarSenha from "../conta/TrocarSenha";
import { useAuth } from "@/contexts/AuthContext";
import AuthGuard from "@/components/auth/AuthGuard";
import styles from "./DefaultLayout.module.css";

type PageShellProps = {
    children: ReactNode;
};

export default function DefaultLayout({ children }: PageShellProps) {
    const [contaAberta, setContaAberta] = useState(false);
    const { usuario } = useAuth();

    return (
        <div style={{ minHeight: "100vh" }}>
            <AppSidebar
                onAbrirConta={() => setContaAberta(true)}
            />

            <div className={styles.conteudoPrincipal}>
                <AppHeader onAbrirConta={() => setContaAberta(true)} />

                <AuthGuard>
                    {usuario?.deveTrocarSenha ? <TrocarSenha obrigatorio /> : children}
                </AuthGuard>
            </div>

            {contaAberta && (
                <Conta onFechar={() => setContaAberta(false)} />
            )}
        </div>
    );
}
