
"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import secureLocalStorage from "react-secure-storage";
import styles from "./login.module.css";
import { fazerLogin } from "@/services/authService";

const Login = () => {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [lembrar, setLembrar] = useState(false);
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState("");

    async function handleLogin(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        try {
            setCarregando(true);
            setErro("");

            const resposta = await fazerLogin({
                email,
                senha,
            });

            // Armazena os dados da sessão
            secureLocalStorage.setItem("token", resposta.token);
            secureLocalStorage.setItem("usuario", {
                usuarioId: resposta.usuarioId,
                nome: resposta.nome,
                tipoUsuario: resposta.tipoUsuario,
                expiraEm: resposta.expiraEm,
                deveTrocarSenha: resposta.deveTrocarSenha,
            });

            router.replace("/painel-executivo");

        } catch (error: any) {
            console.error("Erro completo:", error);

            console.log("Status:", error.response?.status);
            console.log("Resposta da API:", error.response?.data);
            console.log("URL:", error.config?.url);
            console.log("Mensagem:", error.message);

            setErro(
                error.response?.data?.detail ||
                error.response?.data?.message ||
                "Email ou senha inválidos. Tente novamente."
            );
        } finally {
            setCarregando(false);
        }
    }

    return (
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

                    {erro && <p role="alert">{erro}</p>}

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
    );
};

export default Login;
