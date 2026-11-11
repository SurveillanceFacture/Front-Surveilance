"use client"
import TabelaRepresentantes from "@/components/tabelaRepresentante";
import styles from "./representante.module.css";
import DefaultLayout from "@/components/layout/DefaultLayout";
import { useState } from "react";

const ListagemRepresentante = () => {
    const [pesquisa, setPesquisa] = useState("");

    return (
        <DefaultLayout>
            <main id={styles.main}>
                <header className={styles.topoDaTela}>
                    <h1 className={styles.titulo}>
                        Listagem de Representantes das Empresas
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

                        <button className={styles.btnCadastro}>
                            + Cadastrar representante
                        </button>
                    </div>

                    <TabelaRepresentantes pesquisa={pesquisa} />
                </div>
            </main>
         </DefaultLayout>
    );
};

export default ListagemRepresentante;