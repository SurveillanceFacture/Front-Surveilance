"use client"
import { useState, type ReactNode } from "react";
import AppSidebar from "@/components/sidebar/AppSidebar";
import AppHeader from "@/components/header/AppHeader";
import { UserProvider } from "@/contexts/UserContext";
import Conta from "../conta/conta";


type PageShellProps = {
    children: ReactNode;
};

export default function DefaultLayout({ children }: PageShellProps) {
    const [contaAberta, setContaAberta] = useState(false);
    return (
        <UserProvider>
            <div style={{ minHeight: "100vh" }}>
                <AppSidebar  onAbrirConta={() => setContaAberta(true)}/>

                <div
                    style={{
                        marginLeft: 240,
                        minWidth: 0,
                        minHeight: "100vh",
                        backgroundColor: "#fdfbf0",
                    }}
                >
                    <AppHeader />

                    {children}
                </div>
            </div>
            {contaAberta && (
                <Conta onFechar={() => setContaAberta(false)} />
            )}
        </UserProvider>
    );
}
