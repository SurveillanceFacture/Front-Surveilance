
"use client";

import { useState } from "react";

import {
    faStore,
    faChevronDown,
    faTableColumns,
    faListUl,
    faStethoscope,
    faFileCode,
    faUserTie,
    faBuilding,
    faIdBadge,
    faShop,
    faRightFromBracket,
} from "@fortawesome/free-solid-svg-icons";

import Sidebar from "./Sidebar";
import SidebarSection from "./SidebarSection";
import SidebarItem from "./SidebarItem";

import { useUser } from "@/contexts/UserContext";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { normalizarPerfil, podeAcessar } from "@/utils/permissoes";

interface AppSidebarProps {
    onAbrirConta: () => void;
}

export default function AppSidebar({ onAbrirConta }: AppSidebarProps) {
    const [open, setOpen] = useState(false);
    const { logout } = useAuth();
    const router = useRouter();

    const {
        user,
        lojas,
        lojaSelecionada,
        setLojaSelecionada,
        carregandoLojas,
        erroLojas,
    } = useUser();

    const perfil = user.role.trim().toLowerCase();

    const administrador = perfil === "administrador";
    const auditor = perfil === "auditor";

    // Menu e AuthGuard usam a mesma matriz (utils/permissoes).
    const pode = (rota: string) => podeAcessar(normalizarPerfil(user.role), rota);

    // Exibe somente lojas ativas.
    const lojasAtivas = lojas.filter((loja) => loja.status === true);

    const podeSelecionarGeral =
        (administrador || auditor) && lojasAtivas.length > 1;

    const nomeLojaSelecionada =
        lojaSelecionada?.razaoSocial ??
        (podeSelecionarGeral
            ? "Geral"
            : lojasAtivas.length === 1
                ? lojasAtivas[0].razaoSocial
                : "Selecionar loja");

    // O administrador só gerencia representantes e empresas: não tem seletor de loja,
    // dashboard nem telas de análise.
    const mostrarAnalise =
        pode("/divergencias") || pode("/diagnostico") || pode("/upload");

    return (
        <Sidebar logoSrc="/logo.png">
            {!administrador && (
                <SidebarSection title="Visão geral">
                    <SidebarItem
                        label={nomeLojaSelecionada}
                        icon={faStore}
                        variant="box"
                        rightIcon={faChevronDown}
                        expanded={open}
                        onClick={() => setOpen((atual) => !atual)}
                    />

                    {open && (
                        <>
                            {podeSelecionarGeral && (
                                <SidebarItem
                                    label="Geral"
                                    icon={faShop}
                                    selected={lojaSelecionada === null}
                                    onClick={() => {
                                        setLojaSelecionada(null);
                                        setOpen(false);
                                    }}
                                />
                            )}

                            {carregandoLojas && (
                                <li className="px-3 py-2">
                                    Carregando lojas...
                                </li>
                            )}

                            {erroLojas && (
                                <li className="px-3 py-2">
                                    {erroLojas}
                                </li>
                            )}

                            {!carregandoLojas &&
                                !erroLojas &&
                                lojasAtivas.length === 0 && (
                                    <li className="px-3 py-2">
                                        Nenhuma loja ativa disponível.
                                    </li>
                                )}

                            {!carregandoLojas &&
                                !erroLojas &&
                                lojasAtivas.map((loja) => (
                                    <SidebarItem
                                        key={loja.lojaId}
                                        label={loja.razaoSocial}
                                        icon={faShop}
                                        selected={
                                            lojaSelecionada?.lojaId === loja.lojaId
                                        }
                                        onClick={() => {
                                            setLojaSelecionada(loja);
                                            setOpen(false);
                                        }}
                                    />
                                ))}
                        </>
                    )}

                    {pode("/painel-executivo") && (
                        <SidebarItem
                            label="Dashboard"
                            href="/painel-executivo"
                            icon={faTableColumns}
                        />
                    )}
                </SidebarSection>
            )}

            {mostrarAnalise && (
                <SidebarSection title="Análise de dados">
                    {pode("/divergencias") && (
                        <SidebarItem
                            label="Divergências em XMLs"
                            href="/divergencias"
                            icon={faListUl}
                        />
                    )}

                    {pode("/diagnostico") && (
                        <SidebarItem
                            label="Diagnóstico"
                            href="/diagnostico"
                            icon={faStethoscope}
                        />
                    )}

                    {pode("/upload") && (
                        <SidebarItem
                            label="Upload de XML"
                            href="/upload"
                            icon={faFileCode}
                        />
                    )}
                </SidebarSection>
            )}

            {administrador && (
                <SidebarSection title="Representantes/Empresas">
                    <SidebarItem
                        label="Lista de representantes"
                        href="/representantes"
                        icon={faUserTie}
                    />

                    <SidebarItem
                        label="Lista de Empresas"
                        href="/empresas"
                        icon={faBuilding}
                    />
                </SidebarSection>
            )}

            <SidebarSection title="Usuário">
                <SidebarItem
                    label="Conta"
                    onClick={onAbrirConta}
                    icon={faIdBadge}
                />

                <SidebarItem
                    label="Sair"
                    icon={faRightFromBracket}
                    onClick={() => {
                        logout();
                        router.replace("/login");
                    }}
                />
            </SidebarSection>
        </Sidebar>
    );
}
