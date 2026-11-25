
"use client";

import { createContext, useContext, useEffect, useState, type ReactNode, type Dispatch, type SetStateAction } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { listarEmpresas } from "@/services/empresaService";
import type { IEmpresa } from "@/interfaces/IEmpresa";

interface Usuario {
    usuarioId: string;
    name: string;
    role: string;
    email: string;
    avatarUrl?: string;
}

interface UserContextType {
    user: Usuario;
    setUser: Dispatch<SetStateAction<Usuario>>;
    lojas: IEmpresa[];
    lojaSelecionada: IEmpresa | null;
    setLojaSelecionada: Dispatch<SetStateAction<IEmpresa | null>>;
    carregandoLojas: boolean;
    erroLojas: string | null;
}

const usuarioInicial: Usuario = {
    usuarioId: "",
    name: "",
    role: "",
    email: "",
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
    const { usuario, autenticado, carregando } = useAuth();

    const [user, setUser] = useState<Usuario>(usuarioInicial);
    const [lojas, setLojas] = useState<IEmpresa[]>([]);
    const [lojaSelecionada, setLojaSelecionada] = useState<IEmpresa | null>(null);
    const [carregandoLojas, setCarregandoLojas] = useState(false);
    const [erroLojas, setErroLojas] = useState<string | null>(null);
    const [lojasCarregadasPara, setLojasCarregadasPara] = useState<string | null>(null);

    useEffect(() => {
        if (!usuario || !autenticado) {
            setUser(usuarioInicial);
            setLojas([]);
            setLojaSelecionada(null);
            setLojasCarregadasPara(null);
            setErroLojas(null);
            return;
        }

        setUser((atual) => ({
            ...atual,
            usuarioId: usuario.usuarioId,
            name: usuario.nome,
            role: usuario.tipoUsuario,
            email: usuario.email ?? "",
        }));
    }, [usuario, autenticado]);

    useEffect(() => {
        if (carregando || !autenticado || !usuario) return;

        let ativo = true;

        async function carregarLojas() {
            try {
                setCarregandoLojas(true);
                setErroLojas(null);
                setLojasCarregadasPara(null);

                const resposta = await listarEmpresas();

                if (!ativo) return;

                const perfil = usuario!.tipoUsuario.trim().toLowerCase();

                let lojasPermitidas: IEmpresa[] = [];

                if (perfil === "administrador") {
                    lojasPermitidas = resposta.itens;

                } else if (perfil === "auditor") {
                    lojasPermitidas = resposta.itens.filter(
                        (loja) => loja.auditor?.usuarioId === usuario!.usuarioId
                    );

                } else if (perfil === "gerente") {
                    lojasPermitidas = resposta.itens.filter(
                        (loja) => loja.gerente?.usuarioId === usuario!.usuarioId
                    );
                }

                // Verifica se o usuário possui alguma loja vinculada.
                if (lojasPermitidas.length === 0) {
                    if (perfil === "auditor" || perfil === "gerente") {
                        setErroLojas(
                            "Seu usuário ainda não está vinculado a nenhuma loja. Solicite o vínculo ao administrador."
                        );
                    } else if (perfil === "administrador") {
                        setErroLojas(
                            "Nenhuma loja cadastrada no sistema."
                        );
                    } else {
                        setErroLojas(
                            "Nenhuma loja disponível para seu usuário."
                        );
                    }
                }

                const chave = `lojaSelecionada:${usuario!.usuarioId}`;
                const lojaSalva = localStorage.getItem(chave);

                const selecaoRestaurada =
                    lojaSalva && lojaSalva !== "geral"
                        ? lojasPermitidas.find(
                            (loja) => loja.lojaId === lojaSalva
                        ) ?? null
                        : null;

                setLojas(lojasPermitidas);
                setLojaSelecionada(selecaoRestaurada);
                setLojasCarregadasPara(usuario!.usuarioId);

            } catch (error) {
                console.error("Erro ao carregar lojas:", error);

                if (ativo) {
                    setErroLojas(
                        "Não foi possível carregar as lojas. Verifique sua conexão e tente novamente."
                    );

                    setLojas([]);
                    setLojaSelecionada(null);
                }
            } finally {
                if (ativo) {
                    setCarregandoLojas(false);
                }
            }
        }

        carregarLojas();

        return () => {
            ativo = false;
        };
    }, [autenticado, carregando, usuario]);

    useEffect(() => {
        if (!usuario || lojasCarregadasPara !== usuario.usuarioId) return;

        const chave = `lojaSelecionada:${usuario.usuarioId}`;

        localStorage.setItem(
            chave,
            lojaSelecionada?.lojaId ?? "geral"
        );
    }, [lojaSelecionada, usuario, lojasCarregadasPara]);

    const valor: UserContextType = {
        user,
        setUser,
        lojas,
        lojaSelecionada,
        setLojaSelecionada,
        carregandoLojas,
        erroLojas,
    };

    return (
        <UserContext.Provider value={valor}>
            {children}
        </UserContext.Provider>
    );
}

export function useUser() {
    const context = useContext(UserContext);

    if (!context) {
        throw new Error(
            "useUser deve ser utilizado dentro de UserProvider"
        );
    }

    return context;
}
