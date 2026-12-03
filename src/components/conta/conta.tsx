"use client";
import { useRef, useState } from "react";
import * as yup from "yup";
import styles from "./conta.module.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEdit, faBuilding, faKey, faEye, faEyeSlash, faTrash } from "@fortawesome/free-solid-svg-icons";
import { useUser } from "@/contexts/UserContext";
import Notificacao from "../notificacao/notificacao";

import {
    editarNomeEmail as editarNomeEmailSchema,
    editarSenha as editarSenhaSchema,
} from "@/schemas/EditarUsuario";

import {
    editarNomeEmail as editarNomeEmailApi,
    editarSenha as editarSenhaApi,
} from "@/services/usuarioService";

interface ContaProps {
    onFechar: () => void;
}

export default function Conta({ onFechar }: ContaProps) {
    const [notificacao, setNotificacao] = useState<{
        titulo: string;
        mensagem: string;
    } | null>(null);

    const { user, setUser } = useUser();

    const [mostrarSenhaAtual, setMostrarSenhaAtual] = useState(false);
    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [mostrarConfirmacao, setMostrarConfirmacao] = useState(false);
    const [salvando, setSalvando] = useState(false);

    const [nome, setNome] = useState(user.name);
    const [email, setEmail] = useState(user.email);

    const [senhaAtual, setSenhaAtual] = useState("");
    const [senha, setSenha] = useState("");
    const [confirmarSenha, setConfirmarSenha] = useState("");

    const inputFoto = useRef<HTMLInputElement>(null);

    function notificar(titulo: string, mensagem: string) {
        setNotificacao({ titulo, mensagem });
    }

    function alterarFoto(event: React.ChangeEvent<HTMLInputElement>) {
        const arquivo = event.target.files?.[0];

        if (arquivo) {
            const novaFoto = URL.createObjectURL(arquivo);
            setUser((atual) => ({ ...atual, avatarUrl: novaFoto }));
        }
    }

    function removerFoto() {
        setUser((atual) => ({ ...atual, avatarUrl: undefined }));
    }

    async function salvarAlteracoes(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const nomeEmailAlterado =
            nome.trim() !== user.name || email.trim() !== user.email;

        const senhaPreenchida = Boolean(senhaAtual || senha || confirmarSenha);

        if (!nomeEmailAlterado && !senhaPreenchida) {
            notificar("Atenção", "Nenhuma alteração para salvar.");
            return;
        }

        const dadosNomeEmail = { nome: nome.trim(), email: email.trim() };
        const dadosSenha = { senhaAtual, novaSenha: senha };

        try {
            if (nomeEmailAlterado) {
                await editarNomeEmailSchema.validate(dadosNomeEmail, { abortEarly: false });
            }

            if (senhaPreenchida) {
                await editarSenhaSchema.validate(dadosSenha, { abortEarly: false });

                if (senha !== confirmarSenha) {
                    notificar("Atenção", "As senhas não coincidem!");
                    return;
                }
            }
        } catch (error) {
            if (error instanceof yup.ValidationError) {
                notificar("Atenção", error.errors.join("\n"));
            } else {
                notificar("Erro", "Erro ao validar os dados.");
            }
            return;
        }

        setSalvando(true);
        const sucessos: string[] = [];

        try {
            if (nomeEmailAlterado) {
                await editarNomeEmailApi(dadosNomeEmail);

                setUser((atual) => ({
                    ...atual,
                    name: dadosNomeEmail.nome,
                    email: dadosNomeEmail.email,
                }));
                sucessos.push("Nome e e-mail atualizados");
            }

            if (senhaPreenchida) {
                await editarSenhaApi(dadosSenha);

                setSenhaAtual("");
                setSenha("");
                setConfirmarSenha("");
                sucessos.push("Senha alterada");
            }

            notificar("Sucesso", sucessos.join(" e ") + " com sucesso!");
        } catch (error: any) {
            const mensagemApi =
                error?.response?.data?.message ||
                error?.response?.data?.mensagem ||
                "Não foi possível salvar as alterações.";

            const parcial = sucessos.length
                ? `${sucessos.join(" e ")}, mas houve erro: `
                : "";

            notificar("Erro", parcial + mensagemApi);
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
                            <img src={user.avatarUrl} alt="Foto de perfil" className={styles.foto} />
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

                        <div className={styles.campo}>
                            <label htmlFor="senhaAtual">Senha Atual</label>
                            <div className={styles.inputContainer}>
                                <FontAwesomeIcon icon={faKey} />
                                <input
                                    id="senhaAtual"
                                    type={mostrarSenhaAtual ? "text" : "password"}
                                    value={senhaAtual}
                                    onChange={(e) => setSenhaAtual(e.target.value)}
                                    placeholder="Senha atual"
                                />
                                <button
                                    type="button"
                                    className={styles.btnOlho}
                                    onClick={() => setMostrarSenhaAtual(!mostrarSenhaAtual)}
                                >
                                    <FontAwesomeIcon icon={mostrarSenhaAtual ? faEyeSlash : faEye} />
                                </button>
                            </div>
                        </div>

                        <div className={styles.campo}>
                            <label htmlFor="senha">Nova Senha</label>
                            <div className={styles.inputContainer}>
                                <FontAwesomeIcon icon={faKey} />
                                <input
                                    id="senha"
                                    type={mostrarSenha ? "text" : "password"}
                                    value={senha}
                                    onChange={(e) => setSenha(e.target.value)}
                                    placeholder="Nova senha"
                                />
                                <button
                                    type="button"
                                    className={styles.btnOlho}
                                    onClick={() => setMostrarSenha(!mostrarSenha)}
                                >
                                    <FontAwesomeIcon icon={mostrarSenha ? faEyeSlash : faEye} />
                                </button>
                            </div>
                        </div>

                        <div className={styles.campo}>
                            <label htmlFor="confirmarSenha">Confirmar Nova Senha</label>
                            <div className={styles.inputContainer}>
                                <FontAwesomeIcon icon={faKey} />
                                <input
                                    id="confirmarSenha"
                                    type={mostrarConfirmacao ? "text" : "password"}
                                    value={confirmarSenha}
                                    onChange={(e) => setConfirmarSenha(e.target.value)}
                                    placeholder="Confirme a nova senha"
                                />
                                <button
                                    type="button"
                                    className={styles.btnOlho}
                                    onClick={() => setMostrarConfirmacao(!mostrarConfirmacao)}
                                >
                                    <FontAwesomeIcon icon={mostrarConfirmacao ? faEyeSlash : faEye} />
                                </button>
                            </div>
                        </div>

                        <button type="submit" className={styles.btnSalvar} disabled={salvando}>
                            {salvando ? "Salvando..." : "Salvar alterações"}
                        </button>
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
        </>
    );
}