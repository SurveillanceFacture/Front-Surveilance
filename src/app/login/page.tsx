
"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useRouter } from "next/navigation";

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

    const [sessaoExpirada, setSessaoExpirada] = useState(false);

    useEffect(() => {
        const parametros = new URLSearchParams(window.location.search);

        if (parametros.get("expirado") === "true") {
            setSessaoExpirada(true);
            window.history.replaceState({}, "", "/login");
        }
    }, []);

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
            const detalhe = error.response?.data?.detail;

            if (detalhe) {
                setErro("Você está com uma senha temporária. Atualize sua senha.");
                return;
            }

            setErro(
                error.response?.data?.message ||
                "Email ou senha inválidos. Tente novamente."
            );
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

                        <img
                            className={styles.logo}
                            src="/imgs/logoSimples.jpg"
                            alt="logo Surveillance"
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

                        {erro && (
                            <p role="alert">{erro}</p>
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

            {sessaoExpirada && (
                <Notificacao
                    titulo="Sessão expirada"
                    mensagem="Seu acesso expirou. Faça login novamente para continuar."
                    duracao={6000}
                    onFechar={() => setSessaoExpirada(false)}
                />
            )}
        </>
    );
};

export default Login;
