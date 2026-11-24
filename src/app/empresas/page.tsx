"use client"
import TabelaEmpresa from "@/components/tabelaEmpresa";
import styles from "./empresa.module.css";
import DefaultLayout from "@/components/layout/DefaultLayout";
import { useState } from "react";
import Cadastro from "@/components/modals/cadastro";
import { cadastrarEmpresa } from "@/services/empresaService";
import type { EmpresaRequest } from "@/types/empresa";

const ListagemEmpresa = () => {
    const [pesquisa, setPesquisa] = useState("");
    const [modalCadastroAberto, setModalCadastroAberto] = useState(false);

    async function salvarEmpresa(dados: EmpresaRequest) {
        try {
            await cadastrarEmpresa(dados);

            setModalCadastroAberto(false);
            window.location.reload();

        } catch (error) {
            console.error("Erro ao cadastrar empresa:", error);
            throw error;
        }
    }
    return (
        <DefaultLayout>
            <main className={styles.main}>
                <header className={styles.topoDaTela}>
                    <h1 className={styles.titulo}>
                        Listagem de empresas clientes
                    </h1>
                </header>

                <div className={styles.espacoDaTabela}>
                    <div className={styles.pesquisaCadastro}>
                        <input
                            type="search"
                            className={styles.inputPesquisa}
                            placeholder="Pesquisa de empresa"
                            value={pesquisa}
                            onChange={(e) => setPesquisa(e.target.value)}
                        />

                        <button className={styles.btnCadastro} onClick={() => setModalCadastroAberto(true)}>
                            + Cadastrar empresa
                        </button>
                    </div>

                    <TabelaEmpresa pesquisa={pesquisa} />
                </div>
            </main>
            {modalCadastroAberto && (
                <Cadastro
                    tipo="empresa"
                    modo="cadastrar"
                    onSalvar={salvarEmpresa}
                    onFechar={() => setModalCadastroAberto(false)}
                />
            )}
        </DefaultLayout>
    );
};

export default ListagemEmpresa;