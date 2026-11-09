"use client"
import styles from "./tabela.module.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSliders } from "@fortawesome/free-solid-svg-icons";

const empresas = [
    { cnpj: "00.000.000/0000-00", nome: "Empresa 01", tipo: "Matriz" },
    { cnpj: "00.000.000/0000-00", nome: "Empresa 02", tipo: "Filial" },
    { cnpj: "00.000.000/0000-00", nome: "Empresa 03", tipo: "Matriz" },
    { cnpj: "00.000.000/0000-00", nome: "Empresa 04", tipo: "Filial" },
    { cnpj: "00.000.000/0000-00", nome: "Empresa 05", tipo: "Matriz" },
    { cnpj: "00.000.000/0000-00", nome: "Empresa 06", tipo: "Filial" },
    { cnpj: "00.000.000/0000-00", nome: "Empresa 07", tipo: "Matriz" },
    { cnpj: "00.000.000/0000-00", nome: "Empresa 08", tipo: "Filial" },
    { cnpj: "00.000.000/0000-00", nome: "Empresa 09", tipo: "Matriz" },
];

export default function TabelaEmpresas() {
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
                    {empresas.map((empresa, index) => (
                        <tr key={index}>
                            <td>{empresa.cnpj}</td>
                            <td>{empresa.nome}</td>
                            <td>{empresa.tipo}</td>
                            <td>
                                <button
                                    className={styles.botaoAcao}
                                    aria-label={`Configurar ${empresa.nome}`}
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
