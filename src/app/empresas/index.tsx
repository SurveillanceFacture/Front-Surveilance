import TabelaEmpresa from "@/components/tabelaEmpresa";
import styles from "./empresa.module.css";
import DefaultLayout from "@/components/layout/DefaultLayout";

const ListagemEmpresa = () => {
    return (
        <DefaultLayout>
            <main id={styles.main}>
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
                        />

                        <button className={styles.btnCadastro}>
                            + Cadastrar empresa
                        </button>
                    </div>

                    <TabelaEmpresa />
                </div>
            </main>
        </DefaultLayout>
    );
};

export default ListagemEmpresa;