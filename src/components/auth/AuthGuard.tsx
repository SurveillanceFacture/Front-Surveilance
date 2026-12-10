
"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { useAuth } from "@/contexts/AuthContext";
import {ehRotaProtegida, normalizarPerfil, paginaInicial, podeAcessar} from "@/utils/permissoes";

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

    const perfil = normalizarPerfil(usuario?.tipoUsuario);
    const rotaProtegida = ehRotaProtegida(pathname);
    const bloqueada = rotaProtegida && (!autenticado || !podeAcessar(perfil, pathname));
    const destino = autenticado ? paginaInicial(perfil) : "/login";

    useEffect(() => {
        if (!carregando && bloqueada) router.replace(destino);
    }, [carregando, bloqueada, destino, router]);

    if (carregando || bloqueada) return null;

    return <>{children}</>;
}


