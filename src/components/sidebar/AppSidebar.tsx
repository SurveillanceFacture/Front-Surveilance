"use client";

import { useState } from "react";
import {
    faStore, faChevronDown, faTableColumns, faListUl,
    faStethoscope, faFileCode, faUserTie, faBuilding, faIdBadge, faShop,
} from "@fortawesome/free-solid-svg-icons";
import Sidebar from "./Sidebar";
import SidebarSection from "./SidebarSection";
import SidebarItem from "./SidebarItem";

interface AppSidebarProps {
    onAbrirConta: () => void;
}

const lojas = [
    { id: 1, nome: "Loja 1" },
    { id: 2, nome: "Loja 2" },
    { id: 3, nome: "Loja 3" },
]

export default function AppSidebar({ onAbrirConta }: AppSidebarProps) {
    const [open, setOpen] = useState(false);
    const lojasVisiveis = lojas;

    return (
        <Sidebar logoSrc="/logo.png">
            <SidebarSection title="Visão geral">
                <SidebarItem
                    //depois troca o label pelo nome que é do mercado sla
                    label="Bom Preço"
                    icon={faStore}
                    variant="box"
                    rightIcon={faChevronDown}
                    expanded={open}
                    onClick={() => setOpen((o) => !o)}
                />
                {/*futuramente aplica vai mandar um parametro que filtra pela loja algumas paginas*/}
                {open && (
                    <div className="ms-2">
                        {lojasVisiveis.map((loja) => (
                            <li key={loja.id}>
                                <SidebarItem
                                    label={loja.nome}
                                    icon={faShop}
                                />
                            </li>
                        ))}
                    </div>
                )}
                <SidebarItem label="Dashboard" href="/painel-executivo" icon={faTableColumns} />
            </SidebarSection>

            <SidebarSection title="Análise de dados">
                <SidebarItem label="Divergências em XMLs" href="/divergencias" icon={faListUl} />
                <SidebarItem label="Diagnóstico" href="/diagnostico" icon={faStethoscope} />
                <SidebarItem label="Upload de XML" href="/upload" icon={faFileCode} />
            </SidebarSection>

            <SidebarSection title="Representantes/Empresas">
                <SidebarItem label="Lista de representantes" href="/representantes" icon={faUserTie} />
                <SidebarItem label="Lista de Empresas" href="/empresas" icon={faBuilding} />
            </SidebarSection>

            <SidebarSection title="Usuário">
                <SidebarItem label="Conta" onClick={onAbrirConta} icon={faIdBadge} />
            </SidebarSection>
        </Sidebar>
    );
}