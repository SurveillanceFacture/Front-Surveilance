import DefaultLayout from "@/components/layout/DefaultLayout"
import styles from "./upload.module.css"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faBuilding, faFileArrowUp } from '@fortawesome/free-solid-svg-icons'

export const Upload = () => {
    return (
        <>
            <DefaultLayout>
                <main id={styles.main}>
                    <header className={styles.topoDaTela}>
                        <h1 className={styles.titulo}>
                            Upload de arquivos XML
                        </h1>
                        <div className={styles.espacoSubtitulo}>
                            <FontAwesomeIcon icon={faBuilding} size="1x" style={{ fontSize: '0.75rem'}} />
                            <h3 className={styles.subtitulo}>Rede Bom Preço - São Paulo, SP</h3>
                        </div>
                    </header>

                    <div className={styles.espacoParaUpload}>

                        <div className={styles.topoEspaco}>
                            <FontAwesomeIcon icon={faFileArrowUp} size="1x" style={{ fontSize: '1rem', background:"rgba(12, 59, 46, 0.1)", height:"15px", border: "none", borderRadius: "10px", padding: "1%" }} />

                            <div className={styles.informacoes}>
                                <h3 className={styles.tituloInfo}>Upload Exclusivo de Arquivos </h3>
                                <p  className={styles.subitituloInfo}>Recepção direta para motor de conferência fiscal sintática e semântica</p>
                            </div>
                        </div>

                        <div>
                            <div>
                                   <span>1</span>
                                  <h3>Selecione a Tipologia Fiscal:</h3>
                                  <div>
                                    <button></button>
                                    <button></button>
                                    <button></button>
                                    <button></button>
                                    <button></button>
                                    <button></button>
                                  </div>

                                  <div className={styles.upload}>

                                  </div>
                            </div>
                          
                        </div>

                    </div>
                </main>
            </DefaultLayout>
        </>
    )
}