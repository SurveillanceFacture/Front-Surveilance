import TabelaRepresentantes from "@/components/tabelaRepresentante";
import styles from "./representante.module.css";
// import DefaultLayout from "@/components/layout/DefaultLayout";

const ListagemRepresentante = () => {
    return (
        // <DefaultLayout>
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
                            placeholder="Pesquisa de empresa"
                        />

                        <button className={styles.btnCadastro}>
                            + Cadastrar representante
                        </button>
                    </div>

                    <TabelaRepresentantes/>
                </div>
            </main>
        // </DefaultLayout>
    );
};

export default ListagemRepresentante;