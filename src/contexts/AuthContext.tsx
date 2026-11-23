
"use client";

import {
    createContext,
    useContext,
    useEffect,
    useState,
    useMemo,
    ReactNode
} from "react";

import secureLocalStorage from "react-secure-storage";
import { fazerLogin, LoginRequest } from "@/services/authService";

interface UsuarioAuth {
    usuarioId: string;
    nome: string;
    tipoUsuario: string;
    expiraEm: string;
    deveTrocarSenha: boolean;
}

interface AuthContextData {
    usuario: UsuarioAuth | null;
    token: string | null;
    autenticado: boolean;
    carregando: boolean;
    login: (dados: LoginRequest) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextData | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [usuario, setUsuario] = useState<UsuarioAuth | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        const tokenSalvo = secureLocalStorage.getItem("token");
        const usuarioSalvo = secureLocalStorage.getItem("usuario") as UsuarioAuth | null;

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

    async function login(dados: LoginRequest) {
        const resposta = await fazerLogin(dados);

        const dadosUsuario: UsuarioAuth = {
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

    function logout() {
        secureLocalStorage.removeItem("token");
        secureLocalStorage.removeItem("usuario");

        setToken(null);
        setUsuario(null);
    }

    const valor = useMemo(() => ({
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

export function useAuth() {
    const contexto = useContext(AuthContext);

    if (!contexto) {
        throw new Error("useAuth deve ser utilizado dentro de AuthProvider.");
    }

    return contexto;
}
