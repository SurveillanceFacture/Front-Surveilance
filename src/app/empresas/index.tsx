import TabelaEmpresa from "@/components/tabelaEmpresa";
import styles from "./empresa.module.css"
// import {Sidebar} from "../../components/sidebar/index.tsx"


const ListagemEmpresa = () => {
    return(
        <>
            {/* <Sidebar/> */}
            <main id={styles.main}>
                <header className={styles.topoDaTela}>
                    <h1 className={styles.titulo}>Listagem de  empresas clientes</h1>
                    {/* <Perfil/> */}
                </header>
                
                <div className={styles.espacoDaTabela}>
                        <div className={styles.pesquisaCadastro}>
                            <input type="search" className={styles.inputPesquisa} placeholder="Pesquisa de empresa" />

                            <button className={styles.btnCadastro}>+ Cadastrar empresa</button>
                        </div>
                       
                <TabelaEmpresa/>
        
                </div>
            </main>
        </>
    )
}

export default ListagemEmpresa;