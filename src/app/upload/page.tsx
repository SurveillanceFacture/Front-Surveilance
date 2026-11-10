import DefaultLayout from "@/components/layout/DefaultLayout";
import styles from "./upload.module.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {faBuilding,faFileArrowUp,faFile} from "@fortawesome/free-solid-svg-icons";

const tipologias = [
    "NF-e • Mod 55",
    "CT-e • Mod 57",
    "MDF-e • Mod 58",
    "NFS-e Municipal",
    "SPED Fiscal / EFD",
    "Outros / Genérico"
];

export default function Upload() {
    return (
        <DefaultLayout>
            <main id={styles.main}>

                <header className={styles.topoDaTela}>
                    <h1 className={styles.titulo}>
                        Upload de arquivos XML
                    </h1>

                    <div className={styles.espacoSubtitulo}>
                        <FontAwesomeIcon icon={faBuilding} className={styles.iconeEmpresa}/>

                        <h3 className={styles.subtitulo}>
                            Rede Bom Preço - São Paulo, SP
                        </h3>
                    </div>
                </header>

              
                <section className={styles.espacoParaUpload}>

                    <div className={styles.topoEspaco}>
                        <FontAwesomeIcon
                            icon={faFileArrowUp}
                            className={styles.iconeUpload}
                        />

                        <div className={styles.informacoes}>
                            <h3 className={styles.tituloInfo}>
                                Upload Exclusivo de Arquivos
                            </h3>

                            <p className={styles.subtituloInfo}>
                                Recepção direta para motor de conferência
                                fiscal sintática e semântica
                            </p>
                        </div>
                    </div>

               
                    <section className={styles.selecaoTipologia}>
                        <div className={styles.tituloTipologia}>
                            <span className={styles.numeroindicativo}>1</span>
                            <h3 className={styles.txtindicativo}>Selecione a Tipologia Fiscal:</h3>
                        </div>

                        <div className={styles.listaTipologias}>
                            {tipologias.map((tipologia) => (
                                <button
                                    type="button"
                                    key={tipologia}
                                    className={styles.botaoTipologia}
                                >
                                    {tipologia}
                                </button>
                            ))}
                        </div>
                    </section>

                    <label className={styles.upload}>
                        <FontAwesomeIcon icon={faFile} />

                        <strong>
                            Arraste e solte o arquivo XML aqui ou
                            <span> clique para selecionar</span>
                        </strong>

                        <p>
                            O pipeline processará automaticamente o
                            arquivo para validação fiscal.
                        </p>

                        <input
                            type="file"
                            accept=".xml"
                            hidden
                        />
                    </label>

                </section>
            </main>
        </DefaultLayout>
    );
}
