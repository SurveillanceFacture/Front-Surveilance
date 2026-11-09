"use client"
import styles from "./tabela.module.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSliders } from "@fortawesome/free-solid-svg-icons";

const representantes = [
    { id: "123456", nome: "Roberto da Silva", empresa: "Boa noite Cinderela" },
    { id: "123456", nome: "Roberto da Silva", empresa: "Boa noite Cinderela" },
    { id: "123456", nome: "Roberto da Silva", empresa: "Boa noite Cinderela" },
    { id: "123456", nome: "Roberto da Silva", empresa: "Boa noite Cinderela" },
    { id: "123456", nome: "Roberto da Silva", empresa: "Boa noite Cinderela" },
    { id: "123456", nome: "Roberto da Silva", empresa: "Boa noite Cinderela" },
    { id: "123456", nome: "Roberto da Silva", empresa: "Boa noite Cinderela" },
    { id: "123456", nome: "Roberto da Silva", empresa: "Boa noite Cinderela" },
    { id: "123456", nome: "Roberto da Silva", empresa: "Boa noite Cinderela" },
];

export default function TabelaRepresentantes() {
    return (
        <>
            <table className={styles.tabela}>
                <thead>
                    <tr>
                        <th>CNPJ DA EMPRESA</th>
                        <th>NOME DA EMPRESA</th>
                        <th>TIPO</th>
                        <th>AÇÕES</th>
                    </tr>
                </thead>

                <tbody>
                    {representantes.map((representante, index) => (
                        <tr key={index}>
                            <td>{representante.id}</td>
                            <td>{representante.nome}</td>
                            <td>{representante.empresa}</td>
                            <td>
                                <button
                                    className={styles.botaoAcao}
                                    aria-label={`Configurar ${representante.nome}`}
                                    title="Configurar empresa"
                                >
                                    <span className={styles.spanAcoes}><FontAwesomeIcon icon={faSliders} size="1x"  /></span>
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className={styles.paginacao}>
                <span>Página 1 de 52</span>

                <div className={styles.navegacao}>
                    <button disabled>{"|‹"}</button>
                    <button disabled>‹</button>
                    <button className={styles.paginaAtiva}>1</button>
                    <button>2</button>
                    <button>3</button>
                    <span>...</span>
                    <button>52</button>
                    <button>›</button>
                    <button>›|</button>
                </div>
            </div>

        </>
    );
}