
"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { useAuth } from "@/contexts/AuthContext";

const rotasProtegidas = [
    "/clientes",
    "/diagnostico",
    "/divergencias",
    "/empresas",
    "/representantes",
    "/painel-executivo",
    "/upload",
];

const rotasAdministrativas = [
    "/empresas",
    "/representantes",
];

export default function AuthGuard({
    children
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const router = useRouter();

    const { usuario, autenticado, carregando } = useAuth();

    const rotaProtegida = rotasProtegidas.some(
        (rota) => pathname === rota || pathname.startsWith(`${rota}/`)
    );

    const rotaAdministrativa = rotasAdministrativas.some(
        (rota) => pathname === rota || pathname.startsWith(`${rota}/`)
    );

    const administrador =
        usuario?.tipoUsuario.trim().toLowerCase() === "administrador";

    useEffect(() => {
        if (carregando) return;

        if (rotaProtegida && !autenticado) {
            router.replace("/login");
            return;
        }

        if (rotaAdministrativa && autenticado && !administrador) {
            router.replace("/painel-executivo");
        }
    }, [
        carregando,
        autenticado,
        rotaProtegida,
        rotaAdministrativa,
        administrador,
        router
    ]);

    if (carregando) return null;

    if (rotaProtegida && !autenticado) return null;

    if (rotaAdministrativa && !administrador) return null;

    return <>{children}</>;
}

