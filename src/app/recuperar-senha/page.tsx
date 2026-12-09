"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import styles from "./login.module.css"
import {
    redefinirSenhaComToken,
    solicitarRedefinicaoSenha,
} from "@/services/authService";

// A mesma tela atende às duas etapas do fluxo do back:
//  - sem ?token=  -> pede o e-mail (POST /Autenticacao/esqueci-senha)
//  - com ?token=  -> pede a nova senha (POST /Autenticacao/redefinir-senha)
// O link enviado por e-mail aponta para esta rota (RedefinicaoSenha:UrlBase no appsettings do back).
const RecuperarSenha = () => {
    const router = useRouter();

    const [token, setToken] = useState<string | null>(null);
    const [pronto, setPronto] = useState(false);

    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [repetir, setRepetir] = useState("");

    const [enviando, setEnviando] = useState(false);
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");

    useEffect(() => {
        setToken(new URLSearchParams(window.location.search).get("token"));
        setPronto(true);
    }, []);

    const mensagemDeErro = (e: any, padrao: string) =>
        e?.response?.data?.detail ||
        e?.response?.data?.title ||
        padrao;

    async function solicitarLink(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setErro("");
        setSucesso("");

        try {
            setEnviando(true);
            await solicitarRedefinicaoSenha(email.trim());
            setSucesso("Se o e-mail estiver cadastrado, você receberá um link para criar uma nova senha.");
        } catch (e) {
            setErro(mensagemDeErro(e, "Não foi possível enviar o link agora."));
        } finally {
            setEnviando(false);
        }
    }

    async function redefinir(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setErro("");
        setSucesso("");

        if (senha.length < 8) {
            setErro("A nova senha precisa ter ao menos 8 caracteres.");
            return;
        }

        if (senha !== repetir) {
            setErro("As senhas não coincidem.");
            return;
        }

        try {
            setEnviando(true);
            await redefinirSenhaComToken(token!, senha);
            setSucesso("Senha alterada. Redirecionando para o login...");
            window.setTimeout(() => router.replace("/login"), 2000);
        } catch (e) {
            setErro(mensagemDeErro(e, "Link inválido ou expirado. Solicite um novo."));
        } finally {
            setEnviando(false);
        }
    }

    return (
        <>
            <main id={styles.main}>
                <div className={styles.campoLogin}>
                    <div className={styles.headerlogin}>
                        <h1 className={styles.tituloLogin}>Recuperar Senha</h1>
                        <img className={styles.logo} src="../imgs/logoSimples.jpg" alt="logoSurveillance" />
                    </div>

                    {pronto && token ? (
                        <form id={styles.forms} onSubmit={redefinir}>
                            <div className={styles.campoPreenchimento}>
                                <label className={styles.label} htmlFor="senha">Senha</label>
                                <input
                                    id="senha"
                                    className={styles.input}
                                    placeholder="••••••••••••"
                                    type="password"
                                    value={senha}
                                    onChange={(e) => setSenha(e.target.value)}
                                    autoComplete="new-password"
                                    required
                                />
                            </div>

                            <div className={styles.campoPreenchimento}>
                                <label className={styles.label} htmlFor="repetir">Repetir Senha</label>
                                <input
                                    id="repetir"
                                    className={styles.input}
                                    placeholder="••••••••••••"
                                    type="password"
                                    value={repetir}
                                    onChange={(e) => setRepetir(e.target.value)}
                                    autoComplete="new-password"
                                    required
                                />
                            </div>

                            {erro && <p role="alert">{erro}</p>}
                            {sucesso && <p role="status">{sucesso}</p>}

                            <button className={styles.btnLogin} type="submit" disabled={enviando || !!sucesso}>
                                {enviando ? "Salvando..." : "Cadastrar Nova Senha"}
                            </button>
                        </form>
                    ) : pronto ? (
                        <form id={styles.forms} onSubmit={solicitarLink}>
                            <div className={styles.campoPreenchimento}>
                                <label className={styles.label} htmlFor="email">Email</label>
                                <input
                                    id="email"
                                    className={styles.input}
                                    placeholder="exemplo@empresa.com.br"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>

                            {erro && <p role="alert">{erro}</p>}
                            {sucesso && <p role="status">{sucesso}</p>}

                            <button className={styles.btnLogin} type="submit" disabled={enviando}>
                                {enviando ? "Enviando..." : "Enviar link de recuperação"}
                            </button>
                        </form>
                    ) : null}

                    <p className={styles.direitos}>Surveillance fracture © 2026</p>
                </div>
            </main>
        </>
    )
}

export default RecuperarSenha;
