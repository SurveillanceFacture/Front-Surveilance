
"use client";

import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
    type Dispatch,
    type SetStateAction,
} from "react";

import { useAuth } from "@/contexts/AuthContext";
import { listarEmpresas } from "@/services/empresaService";
import { api } from "@/services/api";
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

    const [anterior, setAnterior] = useState<typeof usuario>(null);
    if (usuario !== anterior) {
        setAnterior(usuario);
        setUser(usuario ? {
            usuarioId: usuario.usuarioId,
            name: usuario.nome,
            role: usuario.tipoUsuario,
            email: usuario.email ?? "",
        } : usuarioInicial);
        if (!usuario) {
            setLojas([]);
            setLojaSelecionada(null);
            setLojasCarregadasPara(null);
            setCarregandoLojas(false);
            setErroLojas(null);
        }
    }

    useEffect(() => {
        if (!usuario || !autenticado) return;
        api.get(`usuarios/${usuario.usuarioId}/foto`, { responseType: "blob" })
            .then(r => { if (r.data.size) setUser(a => ({ ...a, avatarUrl: URL.createObjectURL(r.data) })); })
            .catch(() => {});
    }, [usuario, autenticado]);

    useEffect(() => {
        if (carregando || !autenticado || !usuario || usuario.deveTrocarSenha) return;

        let ativo = true;

        const usuarioId = usuario.usuarioId;
        const perfil = usuario.tipoUsuario.trim().toLowerCase();

        async function carregarLojas() {
            try {
                setCarregandoLojas(true);
                setErroLojas(null);
                setLojasCarregadasPara(null);
                setLojas([]);
                setLojaSelecionada(null);

                const resposta = await listarEmpresas();

                if (!ativo) return;

                let lojasPermitidas: IEmpresa[] = [];

                if (perfil === "administrador") {
                    lojasPermitidas = resposta.itens;

                } else if (perfil === "auditor") {
                    lojasPermitidas = resposta.itens.filter(
                        (loja) => loja.auditor?.usuarioId === usuarioId
                    );

                } else if (perfil === "gerente") {
                    lojasPermitidas = resposta.itens.filter(
                        (loja) => loja.gerente?.usuarioId === usuarioId
                    );
                }

                if (lojasPermitidas.length === 0) {
                    if (perfil === "administrador") {
                        setErroLojas("Nenhuma loja cadastrada no sistema.");
                    } else if (perfil === "auditor" || perfil === "gerente") {
                        setErroLojas(
                            "Seu usuário ainda não está vinculado a nenhuma loja. Solicite o vínculo ao administrador."
                        );
                    } else {
                        setErroLojas("Nenhuma loja disponível para seu usuário.");
                    }
                }

                const chave = `lojaSelecionada:${usuarioId}`;
                const lojaSalva = localStorage.getItem(chave);

                const podeSelecionarGeral =
                    (perfil === "administrador" || perfil === "auditor") &&
                    lojasPermitidas.length > 1;

                let selecaoInicial: IEmpresa | null = null;

                if (lojasPermitidas.length === 1) {
                    selecaoInicial = lojasPermitidas[0];
                } else if (podeSelecionarGeral) {
                    if (lojaSalva && lojaSalva !== "geral") {
                        selecaoInicial =
                            lojasPermitidas.find(
                                (loja) => loja.lojaId === lojaSalva
                            ) ?? null;
                    }
                    // Sem loja salva, ou com "geral" salvo, mantém null.
                } else if (lojasPermitidas.length > 1) {
                    selecaoInicial =
                        lojasPermitidas.find(
                            (loja) => loja.lojaId === lojaSalva
                        ) ?? lojasPermitidas[0];
                }

                setLojas(lojasPermitidas);
                setLojaSelecionada(selecaoInicial);
                setLojasCarregadasPara(usuarioId);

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
