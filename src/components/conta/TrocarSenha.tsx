"use client";
import { useState, type FormEvent } from "react";
import axios from "axios";
import styles from "./conta.module.css";
import { editarSenha } from "@/services/usuarioService";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

export default function TrocarSenha({ obrigatorio, onFechar }: { obrigatorio?: boolean; onFechar?: () => void }) {
    const { logout } = useAuth();
    const router = useRouter();
    const [v, setV] = useState({ atual: "", nova: "", confirma: "" });
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState(false);

    function sair() {
        logout();
        router.replace("/login");
    }

    async function salvar(e: FormEvent) {
        e.preventDefault();
        setErro("");
        if (v.nova.length < 8) return setErro("A nova senha precisa de 8 caracteres.");
        if (v.nova !== v.confirma) return setErro("As senhas não coincidem.");
        try {
            await editarSenha({ senhaAtual: v.atual, novaSenha: v.nova });
            setSucesso(true);
            // Dá tempo de ler a mensagem antes de voltar para o login.
            window.setTimeout(sair, 1800);
        } catch (err: unknown) {
            const detalhe = axios.isAxiosError(err) ? err.response?.data?.detail : undefined;
            setErro(detalhe || "Não foi possível alterar a senha.");
        }
    }

    return (
        <div className={styles.fundoModal}>
            <div className={styles.modal}>
                <h2>{obrigatorio ? "Troque sua senha temporária" : "Alterar senha"}</h2>
                {obrigatorio && <p role="alert">Antes de usar o sistema, crie uma senha nova.</p>}
                <form className={styles.formulario} onSubmit={salvar}>
                    {([["atual", "Senha atual"], ["nova", "Nova senha"], ["confirma", "Confirmar nova senha"]] as const).map(([k, r]) => (
                        <div className={styles.campo} key={k}>
                            <label>{r}</label>
                            <div className={styles.inputContainer}>
                                <input type="password" required disabled={sucesso} value={v[k]} onChange={e => setV({ ...v, [k]: e.target.value })} />
                            </div>
                        </div>
                    ))}
                    {erro && <p role="alert">{erro}</p>}
                    {sucesso && <p className={styles.mensagemSucesso} role="status">Senha alterada com sucesso! Entre novamente.</p>}
                    <button type="submit" className={styles.btnSalvar} disabled={sucesso}>Salvar senha</button>
                    {/* Na troca obrigatória, cancelar encerra a sessão: a senha temporária não dá acesso ao sistema. */}
                    <button type="button" className={styles.btnCancelar} disabled={sucesso} onClick={obrigatorio ? sair : onFechar}>
                        Cancelar
                    </button>
                </form>
            </div>
        </div>
    );
}
