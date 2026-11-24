
"use client";

import { createContext, useContext, useEffect, useState, useMemo, ReactNode } from "react";
import secureLocalStorage from "react-secure-storage";
import { fazerLogin } from "@/services/authService";
import { IUsuario } from "@/interfaces/IUsuario";
import { ILoginRequest } from "@/interfaces/ILogin";
import { IAuthContext } from "@/interfaces/IAuthContext";

const AuthContext = createContext<IAuthContext | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {

    const [usuario, setUsuario] = useState<IUsuario | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {

        const tokenSalvo = secureLocalStorage.getItem("token");
        const usuarioSalvo = secureLocalStorage.getItem("usuario") as IUsuario | null;

        if (
            typeof tokenSalvo === "string" &&
            usuarioSalvo &&
            new Date(usuarioSalvo.expiraEm).getTime() > Date.now()
        ) {
            setToken(tokenSalvo);
            setUsuario(usuarioSalvo);
        } else {
            secureLocalStorage.removeItem("token");
            secureLocalStorage.removeItem("usuario");
        }

        setCarregando(false);

    }, []);

    async function login(dados: ILoginRequest): Promise<void> {

        const resposta = await fazerLogin(dados);

        const dadosUsuario: IUsuario = {
            usuarioId: resposta.usuarioId,
            nome: resposta.nome,
            tipoUsuario: resposta.tipoUsuario,
            expiraEm: resposta.expiraEm,
            deveTrocarSenha: resposta.deveTrocarSenha
        };

        secureLocalStorage.setItem("token", resposta.token);
        secureLocalStorage.setItem("usuario", dadosUsuario);

        setToken(resposta.token);
        setUsuario(dadosUsuario);
    }

    function logout(): void {

        secureLocalStorage.removeItem("token");
        secureLocalStorage.removeItem("usuario");

        setToken(null);
        setUsuario(null);
    }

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
