"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import styles from "./conta.module.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEdit, faBuilding, faTrash } from "@fortawesome/free-solid-svg-icons";
import { useUser } from "@/contexts/UserContext";
import Notificacao from "../notificacao/notificacao";

import { api } from "@/services/api";
import secureLocalStorage from "react-secure-storage";
import TrocarSenha from "./TrocarSenha";

interface ContaProps {
    onFechar: () => void;
}

export default function Conta({ onFechar }: ContaProps) {
    const [notificacao, setNotificacao] = useState<{
        titulo: string;
        mensagem: string;
    } | null>(null);

    const { user, setUser } = useUser();

    const [trocando, setTrocando] = useState(false);
    const [salvando, setSalvando] = useState(false);

    const [nome, setNome] = useState(user.name);
    const [email, setEmail] = useState(user.email);

    const [senhaAtual, setSenhaAtual] = useState("");
    const mudou = nome.trim() !== user.name || email.trim() !== user.email;
    const inputFoto = useRef<HTMLInputElement>(null);

    function notificar(titulo: string, mensagem: string) {
        setNotificacao({ titulo, mensagem });
    }

    async function alterarFoto(event: React.ChangeEvent<HTMLInputElement>) {
        const arquivo = event.target.files?.[0];
        event.target.value = "";
        if (!arquivo) return;
        if (arquivo.size > 2_000_000) return notificar("Atenção", "A foto deve ter no máximo 2 MB.");
        const dados = new FormData();
        dados.append("arquivo", arquivo);
        try {
            await api.put("usuarios/me/foto", dados);
            setUser((u) => ({ ...u, avatarUrl: URL.createObjectURL(arquivo) }));
        } catch (e: any) {
            notificar("Erro", e.response?.data?.detail || "Não foi possível enviar a foto.");
        }
    }

    async function removerFoto() {
        try {
            await api.delete("usuarios/me/foto");
            setUser((u) => ({ ...u, avatarUrl: undefined }));
        } catch {
            notificar("Erro", "Não foi possível remover a foto.");
        }
    }

    async function salvarAlteracoes(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const novoNome = nome.trim(), novoEmail = email.trim();
        if (!mudou) return notificar("Atenção", "Nenhuma alteração para salvar.");
        if (!senhaAtual) return notificar("Atenção", "Confirme com sua senha atual.");
        setSalvando(true);
        try {
            if (novoNome !== user.name) await api.put("usuarios/me", { senhaAtual, novoNome });
            if (novoEmail !== user.email) await api.put("usuarios/me/email", { senhaAtual, novoEmail });
            setUser((u) => ({ ...u, name: novoNome, email: novoEmail }));
            const salvo = secureLocalStorage.getItem("usuario") as object;
            secureLocalStorage.setItem("usuario", { ...salvo, nome: novoNome, email: novoEmail });
            setSenhaAtual("");
            notificar("Sucesso", "Dados atualizados.");
        } catch (e: any) {
            notificar("Erro", e.response?.data?.detail || "Não foi possível salvar.");
        } finally {
            setSalvando(false);
        }
    }

    return (
        <>
            <div className={styles.fundoModal} onClick={onFechar}>
                <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                    <button type="button" className={styles.btnFechar} onClick={onFechar}>
                        ×
                    </button>

                    <div className={styles.areaFoto}>
                        {user.avatarUrl ? (
                            <Image width={96} height={96} unoptimized src={user.avatarUrl} alt="Foto de perfil" className={styles.foto} />
                        ) : (
                            <div className={styles.fotoSemImagem}>
                                {user.name.trim().charAt(0).toUpperCase()}
                            </div>
                        )}

                        <input
                            ref={inputFoto}
                            type="file"
                            accept="image/*"
                            onChange={alterarFoto}
                            hidden
                        />

                        <div className={styles.acoesFoto}>
                            <button
                                type="button"
                                className={styles.btnEditar}
                                onClick={() => inputFoto.current?.click()}
                            >
                                Editar foto
                                <FontAwesomeIcon icon={faEdit} size="1x" />
                            </button>

                            {user.avatarUrl && (
                                <button
                                    type="button"
                                    className={styles.btnRemover}
                                    onClick={removerFoto}
                                >
                                    Remover foto
                                    <FontAwesomeIcon icon={faTrash} size="1x" />
                                </button>
                            )}
                        </div>
                    </div>

                    <form className={styles.formulario} onSubmit={salvarAlteracoes}>
                        <div className={styles.campo}>
                            <label htmlFor="nome">Nome</label>
                            <div className={styles.inputContainer}>
                                <FontAwesomeIcon icon={faBuilding} />
                                <input
                                    id="nome"
                                    type="text"
                                    value={nome}
                                    onChange={(e) => setNome(e.target.value)}
                                    placeholder="Digite seu nome"
                                />
                            </div>
                        </div>

                        <div className={styles.campo}>
                            <label htmlFor="email">E-mail</label>
                            <div className={styles.inputContainer}>
                                <FontAwesomeIcon icon={faBuilding} />
                                <input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Digite seu e-mail"
                                />
                            </div>
                        </div>

                        {mudou && (
                            <div className={styles.campo}>
                                <label htmlFor="senhaAtual">Senha atual (para confirmar)</label>
                                <div className={styles.inputContainer}>
                                    <input id="senhaAtual" type="password" value={senhaAtual} onChange={(e) => setSenhaAtual(e.target.value)} />
                                </div>
                            </div>
                        )}
                        <button type="submit" className={styles.btnSalvar} disabled={salvando}>
                            {salvando ? "Salvando..." : "Salvar alterações"}
                        </button>
                        <button type="button" className={styles.btnEditar} onClick={() => setTrocando(true)}>Alterar senha</button>
                    </form>
                </div>
            </div>

            {notificacao && (
                <Notificacao
                    titulo={notificacao.titulo}
                    mensagem={notificacao.mensagem}
                    duracao={6000}
                    onFechar={() => setNotificacao(null)}
                />
            )}
            {trocando && <TrocarSenha onFechar={() => setTrocando(false)} />}
        </>
    );
}