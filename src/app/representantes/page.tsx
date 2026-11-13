"use client"
import TabelaRepresentantes from "@/components/tabelaRepresentante";
import styles from "./representante.module.css";
import DefaultLayout from "@/components/layout/DefaultLayout";
import { useState } from "react";
import Cadastro from "@/components/modals/cadastro";

const ListagemRepresentante = () => {
    const [pesquisa, setPesquisa] = useState("");
    const [modalCadastroAberto, setModalCadastroAberto] = useState(false);
    return (
        <DefaultLayout>
            <main className={styles.main}>
                <header className={styles.topoDaTela}>
                    <h1 className={styles.titulo}>
                        Listagem de representantes das empresas
                    </h1>
                </header>

                <div className={styles.espacoDaTabela}>
                    <div className={styles.pesquisaCadastro}>
                        <input
                            type="search"
                            className={styles.inputPesquisa}
                            placeholder="Pesquisa de representante"
                            value={pesquisa}
                            onChange={(e) => setPesquisa(e.target.value)}
                        />

                        <button className={styles.btnCadastro} onClick={() => setModalCadastroAberto(true)}>
                            + Cadastrar representante
                        </button>
                    </div>

                    <TabelaRepresentantes pesquisa={pesquisa} />
                </div>
            </main>
            {modalCadastroAberto && (
                <Cadastro
                    tipo="representante"
                    modo="cadastrar"
                    onFechar={() => setModalCadastroAberto(false)}
                />
            )}
        </DefaultLayout>
    );
};

export default ListagemRepresentante;