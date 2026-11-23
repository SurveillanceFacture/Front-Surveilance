
"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import secureLocalStorage from "react-secure-storage";

interface Usuario {
    expiraEm?: string;
}

const rotasProtegidas = [
    "/clientes",
    "/diagnostico",
    "/divergencias",
    "/empresas",
    "/representantes",
    "/painel-executivo",
    "/upload",
];

const rotasPublicas = [
    "/login",
    "/cadastro",
    "/recuperar-senha",
];

export default function AuthGuard({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const router = useRouter();

    const [verificando, setVerificando] = useState(true);

    useEffect(() => {
        const rotaPublica = rotasPublicas.some(
            (rota) => pathname === rota || pathname.startsWith(`${rota}/`)
        );

        const rotaProtegida = rotasProtegidas.some(
            (rota) => pathname === rota || pathname.startsWith(`${rota}/`)
        );

        if (!rotaProtegida || rotaPublica) {
            setVerificando(false);
            return;
        }

        const token = secureLocalStorage.getItem("token");
        const usuario = secureLocalStorage.getItem("usuario") as Usuario | null;

        const expiracao = usuario?.expiraEm
            ? new Date(usuario.expiraEm).getTime()
            : NaN;

        const tokenExpirado =
            Number.isFinite(expiracao) && Date.now() >= expiracao;

        if (!token || tokenExpirado) {
            secureLocalStorage.removeItem("token");
            secureLocalStorage.removeItem("usuario");

            router.replace("/login");
            return;
        }

        setVerificando(false);

    }, [pathname, router]);

    if (verificando) {
        return null;
    }

    return <>{children}</>;
}
