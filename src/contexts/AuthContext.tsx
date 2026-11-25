
"use client";
import { createContext, useContext, useEffect, useState, useMemo, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import secureLocalStorage from "react-secure-storage";
import { fazerLogin } from "@/services/authService";
import type { IUsuario } from "@/interfaces/IUsuario";
import type { ILoginRequest } from "@/interfaces/ILogin";
import type { IAuthContext } from "@/interfaces/IAuthContext";

const AuthContext = createContext<IAuthContext | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();

    const [usuario, setUsuario] = useState<IUsuario | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [carregando, setCarregando] = useState(true);

    // Recupera a sessão salva
    useEffect(() => {
        const tokenSalvo = secureLocalStorage.getItem("token");
        const usuarioSalvo = secureLocalStorage.getItem("usuario") as IUsuario | null;

        const expiracao = usuarioSalvo?.expiraEm
            ? new Date(usuarioSalvo.expiraEm).getTime()
            : NaN;

        const sessaoValida =
            typeof tokenSalvo === "string" &&
            !!usuarioSalvo &&
            Number.isFinite(expiracao) &&
            expiracao > Date.now();

        if (sessaoValida) {
            setToken(tokenSalvo as string);
            setUsuario(usuarioSalvo);
        } else {
            secureLocalStorage.removeItem("token");
            secureLocalStorage.removeItem("usuario");

            setToken(null);
            setUsuario(null);

            if (tokenSalvo && usuarioSalvo) {
                router.replace("/login?expirado=true");
            }
        }

        setCarregando(false);
    }, [router]);

    // Realiza login
    async function login(dados: ILoginRequest): Promise<void> {
        const resposta = await fazerLogin(dados);


        const dadosUsuario: IUsuario = {
            usuarioId: resposta.usuarioId,
            nome: resposta.nome,
            tipoUsuario: resposta.tipoUsuario,
            expiraEm: resposta.expiraEm,
            deveTrocarSenha: resposta.deveTrocarSenha,
            email: dados.email
        };


        secureLocalStorage.setItem("token", resposta.token);
        secureLocalStorage.setItem("usuario", dadosUsuario);

        setToken(resposta.token);
        setUsuario(dadosUsuario);
    }

    // Encerra a sessão
    function logout(): void {
        secureLocalStorage.removeItem("token");
        secureLocalStorage.removeItem("usuario");

        setToken(null);
        setUsuario(null);
    }

    // Monitora automaticamente a expiração
    useEffect(() => {
        if (!token || !usuario || carregando) return;

        const expiracao = new Date(usuario.expiraEm).getTime();
        const tempoRestante = expiracao - Date.now();

        if (!Number.isFinite(expiracao) || tempoRestante <= 0) {
            secureLocalStorage.removeItem("token");
            secureLocalStorage.removeItem("usuario");

            setToken(null);
            setUsuario(null);

            router.replace("/login?expirado=true");
            return;
        }

        const temporizador = window.setTimeout(() => {
            secureLocalStorage.removeItem("token");
            secureLocalStorage.removeItem("usuario");

            setToken(null);
            setUsuario(null);

            router.replace("/login?expirado=true");
        }, tempoRestante);

        return () => window.clearTimeout(temporizador);
    }, [token, usuario, carregando, router]);

    const valor = useMemo<IAuthContext>(() => ({
        usuario,
        token,
        autenticado: !!token && !!usuario,
        carregando,
        login,
        logout
    }), [usuario, token, carregando]);

    return (
        <AuthContext.Provider value={valor}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): IAuthContext {
    const contexto = useContext(AuthContext);

    if (!contexto) {
        throw new Error("useAuth deve ser utilizado dentro de AuthProvider.");
    }

    return contexto;
}
