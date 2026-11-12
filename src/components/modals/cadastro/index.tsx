
"use client";

import styles from "./cadastro.module.css";

interface DadosCadastro {
    id?: string;
    cnpj?: string;
    nome?: string;
    tipo?: string;
    empresa?: string;
}

interface CadastroProps {
    tipo: "empresa" | "representante";
    modo: "cadastrar" | "editar";
    dados?: DadosCadastro;
    onFechar: () => void;
}

export default function Cadastro({ tipo, modo, dados, onFechar}: CadastroProps) {

    const titulo = modo === "editar" ? "Editar" : "Cadastrar";

    return (
        <div className={styles.fundoModal} onClick={onFechar}>

            <div
                className={styles.modal}
                onClick={(e) => e.stopPropagation()}
            >

                <h2>
                    {titulo} {tipo === "empresa" ? "empresa" : "representante"}
                </h2>

                <form onSubmit={(e) => e.preventDefault()}>

                    {tipo === "empresa" ? (
                        <>
                            <label>Nome da empresa</label>
                            <input
                                type="text"
                                defaultValue={dados?.nome ?? ""}
                                placeholder="Digite o nome da empresa"
                            />

                            <label>CNPJ</label>
                            <input
                                type="text"
                                defaultValue={dados?.cnpj ?? ""}
                                placeholder="Digite o CNPJ"
                            />

                            <label>Tipo</label>
                            <select defaultValue={dados?.tipo ?? "Matriz"}>
                                <option value="Matriz">Matriz</option>
                                <option value="Filial">Filial</option>
                            </select>
                        </>
                    ) : (
                        <>
                            <label>Nome do representante</label>
                            <input
                                type="text"
                                defaultValue={dados?.nome ?? ""}
                                placeholder="Digite o nome"
                            />

                            <label>ID do representante</label>
                            <input
                                type="text"
                                defaultValue={dados?.id ?? ""}
                                placeholder="Digite o ID"
                            />

                            <label>Empresa</label>
                            <input
                                type="text"
                                defaultValue={dados?.empresa ?? ""}
                                placeholder="Digite a empresa"
                            />
                        </>
                    )}

                    <div className={styles.botoes}>
                        <button
                            type="button"
                            onClick={onFechar}
                        >
                            Cancelar
                        </button>

                        <button type="submit">
                            {modo === "editar" ? "Salvar alterações" : "Cadastrar"}
                        </button>
                    </div>

                </form>

            </div>
        </div>
    );
}
