"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import styles from "./login.module.css"
import {
    redefinirSenhaComCodigo,
    solicitarRedefinicaoSenha,
} from "@/services/authService";

// A mesma tela atende às duas etapas do fluxo do back:
//  1. pede o e-mail            (POST /Autenticacao/esqueci-senha)
//  2. pede código e nova senha (POST /Autenticacao/redefinir-senha)
const RecuperarSenha = () => {
    const router = useRouter();

    const [codigoSolicitado, setCodigoSolicitado] = useState(false);
    const [codigo, setCodigo] = useState("");

    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [repetir, setRepetir] = useState("");

    const [enviando, setEnviando] = useState(false);
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");

    const mensagemDeErro = (e: any, padrao: string) =>
        e?.response?.data?.detail ||
        e?.response?.data?.title ||
        padrao;

    async function solicitarCodigo(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setErro("");
        setSucesso("");

        try {
            setEnviando(true);
            await solicitarRedefinicaoSenha(email.trim());
            setCodigoSolicitado(true);
            setSucesso("Se o e-mail estiver cadastrado, você receberá um código. Digite-o abaixo.");
        } catch (e) {
            setErro(mensagemDeErro(e, "Não foi possível enviar o código agora."));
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
            await redefinirSenhaComCodigo(email.trim(), codigo.trim(), senha);
            setSucesso("Senha alterada. Redirecionando para o login...");
            window.setTimeout(() => router.replace("/login"), 2000);
        } catch (e) {
            setErro(mensagemDeErro(e, "Código inválido ou expirado. Solicite um novo."));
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

                    {codigoSolicitado ? (
                        <form id={styles.forms} onSubmit={redefinir}>
                            <div className={styles.campoPreenchimento}>
                                <label className={styles.label} htmlFor="codigo">Código recebido por e-mail</label>
                                <input
                                    id="codigo"
                                    className={styles.input}
                                    type="text"
                                    value={codigo}
                                    onChange={(e) => setCodigo(e.target.value)}
                                    autoComplete="one-time-code"
                                    autoCapitalize="characters"
                                    maxLength={16}
                                    required
                                />
                            </div>
                            <div className={styles.campoPreenchimento}>
                                <label className={styles.label} htmlFor="senha">Nova senha</label>
                                <input
                                    id="senha"
                                    className={styles.input}
                                    type="password"
                                    value={senha}
                                    onChange={(e) => setSenha(e.target.value)}
                                    autoComplete="new-password"
                                    placeholder="Mínimo de 8 caracteres"
                                    required
                                />
                            </div>
                            <div className={styles.campoPreenchimento}>
                                <label className={styles.label} htmlFor="repetir">Confirmar nova senha</label>
                                <input
                                    id="repetir"
                                    className={styles.input}
                                    type="password"
                                    value={repetir}
                                    onChange={(e) => setRepetir(e.target.value)}
                                    autoComplete="new-password"
                                    required
                                />
                            </div>
                            {erro && <p style={{ color: "#0C3B2E" }} role="alert">{erro}</p>}
                            {sucesso && <p style={{ color: "#0C3B2E" }} role="status">{sucesso}</p>}
                            <button className={styles.btnLogin} type="submit" disabled={enviando}>
                                {enviando ? "Enviando..." : "Redefinir senha"}
                            </button>
                            <button
                                className={styles.btnLogin}
                                type="button"
                                onClick={() => { setCodigoSolicitado(false); setCodigo(""); setErro(""); setSucesso(""); }}
                            >
                                Pedir outro código
                            </button>
                        </form>
                    ) : (
                        <form id={styles.forms} onSubmit={solicitarCodigo}>
                            <div className={styles.campoPreenchimento}>
                                <label className={styles.label} htmlFor="email">E-mail</label>
                                <input
                                    id="email"
                                    className={styles.input}
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    autoComplete="email"
                                    placeholder="exemplo@empresa.com.br"
                                    required
                                />
                            </div>
                            {erro && <p style={{ color: "#0C3B2E" }} role="alert">{erro}</p>}
                            {sucesso && <p style={{ color: "#0C3B2E" }} role="status">{sucesso}</p>}
                            <button className={styles.btnLogin} type="submit" disabled={enviando}>
                                {enviando ? "Enviando..." : "Enviar código"}
                            </button>
                        </form>
                    )}

                    <Link href="/login" style={{ color: "#0C3B2E", fontSize: "0.94rem", display: "inline-block", marginTop: 20 }}>
                        Voltar ao login
                    </Link>

                    <p className={styles.direitos}>Surveillance Facture © 2026</p>
                </div>
            </main>
        </>
    )
}

export default RecuperarSenha;
