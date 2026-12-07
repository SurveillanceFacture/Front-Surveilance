"use client";
import { useState, type FormEvent } from "react";
import styles from "./conta.module.css";
import { editarSenha } from "@/services/usuarioService";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

export default function TrocarSenha({ obrigatorio, onFechar }: { obrigatorio?: boolean; onFechar?: () => void }) {
    const { logout } = useAuth();
    const router = useRouter();
    const [v, setV] = useState({ atual: "", nova: "", confirma: "" });
    const [erro, setErro] = useState("");

    async function salvar(e: FormEvent) {
        e.preventDefault();
        if (v.nova.length < 8) return setErro("A nova senha precisa de 8 caracteres.");
        if (v.nova !== v.confirma) return setErro("As senhas não coincidem.");
        try {
            await editarSenha({ senhaAtual: v.atual, novaSenha: v.nova });
            alert("Senha alterada. Entre novamente.");
            logout();
            router.replace("/login");
        } catch (err: any) {
            setErro(err.response?.data?.detail || "Não foi possível alterar a senha.");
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
                                <input type="password" required value={v[k]} onChange={e => setV({ ...v, [k]: e.target.value })} />
                            </div>
                        </div>
                    ))}
                    {erro && <p role="alert">{erro}</p>}
                    <button type="submit" className={styles.btnSalvar}>Salvar senha</button>
                    <button type="button" className={styles.btnRemover} onClick={obrigatorio ? () => { logout(); router.replace("/login"); } : onFechar}>
                        {obrigatorio ? "Sair" : "Cancelar"}
                    </button>
                </form>
            </div>
        </div>
    );
}
