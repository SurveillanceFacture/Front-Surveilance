
"use client";
import { createContext, useContext, useEffect, useRef, useState, useMemo, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import secureLocalStorage from "react-secure-storage";
import { fazerLogin, renovarSessao } from "@/services/authService";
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
    // Validade do token em uso. Fica separada de "usuario" para que renovar a sessão
    // não recarregue lojas/foto, que dependem da identidade do objeto usuario.
    const [expiraEm, setExpiraEm] = useState<string | null>(null);
    const ultimaAtividade = useRef(Date.now());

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
            setExpiraEm(usuarioSalvo!.expiraEm);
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
    async function login(dados: ILoginRequest): Promise<IUsuario> {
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
        setExpiraEm(resposta.expiraEm);

        return dadosUsuario;
    }

    // Encerra a sessão
    function logout(): void {
        secureLocalStorage.removeItem("token");
        secureLocalStorage.removeItem("usuario");

        setToken(null);
        setUsuario(null);
        setExpiraEm(null);
    }

    // Registra atividade do usuário (só quem está usando a tela tem a sessão renovada).
    useEffect(() => {
        if (!token) return;

        const marcar = () => { ultimaAtividade.current = Date.now(); };
        const eventos = ["pointerdown", "keydown", "scroll"] as const;

        marcar();
        eventos.forEach((e) => window.addEventListener(e, marcar, { passive: true }));

        return () => eventos.forEach((e) => window.removeEventListener(e, marcar));
    }, [token]);

    // Renova o token (POST /Autenticacao/renovar) ~2 min antes de vencer, se houve atividade recente.
    // Sem atividade, ou se a renovação falhar, o temporizador de expiração abaixo encerra a sessão.
    useEffect(() => {
        if (!token || !expiraEm || carregando) return;

        const expiracao = new Date(expiraEm).getTime();
        const espera = Math.max(0, expiracao - Date.now() - 2 * 60 * 1000);

        const temporizador = window.setTimeout(async () => {
            const ativoRecentemente = Date.now() - ultimaAtividade.current < 10 * 60 * 1000;
            if (!ativoRecentemente) return;

            try {
                const nova = await renovarSessao();

                const salvo = secureLocalStorage.getItem("usuario") as IUsuario | null;
                secureLocalStorage.setItem("token", nova.token);
                if (salvo) {
                    secureLocalStorage.setItem("usuario", { ...salvo, expiraEm: nova.expiraEm });
                }

                setToken(nova.token);
                setExpiraEm(nova.expiraEm);
            } catch {
                // Mantém o token atual; o temporizador de expiração cuida do resto.
            }
        }, espera);

        return () => window.clearTimeout(temporizador);
    }, [token, expiraEm, carregando]);

    // Monitora automaticamente a expiração
    useEffect(() => {
        if (!token || !usuario || !expiraEm || carregando) return;

        const expiracao = new Date(expiraEm).getTime();
        const tempoRestante = expiracao - Date.now();

        const encerrar = () => {
            secureLocalStorage.removeItem("token");
            secureLocalStorage.removeItem("usuario");

            setToken(null);
            setUsuario(null);
            setExpiraEm(null);

            router.replace("/login?expirado=true");
        };

        if (!Number.isFinite(expiracao) || tempoRestante <= 0) {
            encerrar();
            return;
        }

        const temporizador = window.setTimeout(encerrar, tempoRestante);

        return () => window.clearTimeout(temporizador);
    }, [token, usuario, expiraEm, carregando, router]);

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
