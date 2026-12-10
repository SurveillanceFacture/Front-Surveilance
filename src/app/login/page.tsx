
"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import Image from "next/image";
import Link from "next/link";
import styles from "./login.module.css";

import { useAuth } from "@/contexts/AuthContext";
import Notificacao from "@/components/notificacao/notificacao";

const Login = () => {
    const router = useRouter();
    const { login } = useAuth();

    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [lembrar, setLembrar] = useState(false);
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState("");

    const [avisoFechado, setAvisoFechado] = useState(false);
    const expirado = useSyncExternalStore(
        () => () => { },
        () => window.location.search.includes("expirado=true"),
        () => false
    );

    async function handleLogin(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        try {
            setCarregando(true);
            setErro("");

            await login({
                email,
                senha,
            });

            router.replace("/painel-executivo");

        } catch (error: any) {
            setErro(error.response?.data?.detail || "Não foi possível entrar.");
        }
        finally {
            setCarregando(false);
        }
    }

    return (
        <>
            <main id={styles.main}>
                <div className={styles.campoLogin}>
                    <div className={styles.headerlogin}>
                        <h1 className={styles.tituloLogin}>Login</h1>

                        <Image
                            width={120}
                            height={120}
                            className={styles.logo}
                            src="/imgs/logoSimples.jpg"
                            alt="Logo Surveillance"
                            unoptimized
                        />

                        <h2 className={styles.subTituloLogin}>
                            Use suas credenciais para acessar o sistema
                        </h2>
                    </div>

                    <form id={styles.forms} onSubmit={handleLogin}>
                        <div className={styles.campoPreenchimento}>
                            <label className={styles.label} htmlFor="email">
                                Email
                            </label>

                            <input
                                className={styles.input}
                                id="email"
                                type="email"
                                placeholder="exemplo@empresa.com.br"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className={styles.campoPreenchimento}>
                            <label className={styles.label} htmlFor="senha">
                                Senha
                            </label>

                            <input
                                className={styles.input}
                                id="senha"
                                type="password"
                                placeholder="••••••••••••"
                                value={senha}
                                onChange={(e) => setSenha(e.target.value)}
                                required
                            />
                        </div>

                        <div>
                            <label className={styles.labelCheck}>
                                <input
                                    className={styles.inputCheck}
                                    type="checkbox"
                                    checked={lembrar}
                                    onChange={(e) => setLembrar(e.target.checked)}
                                />
                                Lembrar deste dispositivo por 30 dias
                            </label>
                        </div>

                        <Link href="/recuperar-senha" style={{ color: "#0C3B2E", fontSize: "0.94rem" }}>
                            Esqueci minha senha
                        </Link>

                        {erro && (
                            <p style={{color:"#0C3B2E"}} role="alert">{erro}</p>
                        )}

                        <button
                            className={styles.btnLogin}
                            type="submit"
                            disabled={carregando}
                        >
                            {carregando ? "Entrando..." : "Logar"}
                        </button>
                    </form>

                    <p className={styles.direitos}>
                        Surveillance Facture © 2026
                    </p>
                </div>
            </main>

            {expirado && !avisoFechado && (
                <Notificacao
                    titulo="Sessão expirada"
                    mensagem="Seu acesso expirou. Faça login novamente para continuar."
                    duracao={6000}
                    onFechar={() => { setAvisoFechado(true); router.replace("/login"); }}
                />
            )}
        </>
    );
};

export default Login;
