"use client"
import styles from "./tabela.module.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSliders } from "@fortawesome/free-solid-svg-icons";
import { useState } from "react";

const empresas = [
    { cnpj: "00.000.000/0000-01", nome: "Empresa 01", tipo: "Matriz" },
    { cnpj: "00.000.000/0000-02", nome: "Empresa 02", tipo: "Filial" },
    { cnpj: "00.000.000/0000-03", nome: "Empresa 03", tipo: "Matriz" },
    { cnpj: "00.000.000/0000-04", nome: "Empresa 04", tipo: "Filial" },
    { cnpj: "00.000.000/0000-05", nome: "Empresa 05", tipo: "Matriz" },
    { cnpj: "00.000.000/0000-06", nome: "Empresa 06", tipo: "Filial" },
    { cnpj: "00.000.000/0000-07", nome: "Empresa 07", tipo: "Matriz" },
    { cnpj: "00.000.000/0000-08", nome: "Empresa 08", tipo: "Filial" },
    { cnpj: "00.000.000/0000-09", nome: "Empresa 09", tipo: "Matriz" },
];

export default function TabelaEmpresas() {
    const [paginaAtual, setPaginaAtual] = useState(1);

    const itensPorPagina = 7;

    const totalPaginas = Math.ceil(empresas.length / itensPorPagina);

    const indiceInicial = (paginaAtual - 1) * itensPorPagina;

    const empresasPaginadas = empresas.slice(
        indiceInicial,
        indiceInicial + itensPorPagina
    );

    function mudarPagina(pagina: number) {
        if (pagina >= 1 && pagina <= totalPaginas) {
            setPaginaAtual(pagina);
        }
    }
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
                    {empresasPaginadas.map((empresa) => (
                        <tr key={empresa.cnpj}>
                            <td>{empresa.cnpj}</td>
                            <td>{empresa.nome}</td>
                            <td>{empresa.tipo}</td>

                            <td>
                                <button
                                    className={styles.botaoAcao}
                                    aria-label={`Configurar ${empresa.nome}`}
                                    title="Configurar empresa"
                                >
                                    <span className={styles.spanAcoes}>
                                        <FontAwesomeIcon
                                            icon={faSliders}
                                            size="1x"
                                        />
                                    </span>
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className={styles.paginacao}>
                <span>
                    Mostrando {empresas.length === 0 ? 0 : indiceInicial + 1}
                    {" "}até {Math.min(indiceInicial + itensPorPagina, empresas.length)}
                    {" "}de {empresas.length} empresas
                </span>

                <div className={styles.navegacao}>
                    <button
                        onClick={() => mudarPagina(paginaAtual - 1)}
                        disabled={paginaAtual === 1}
                    >
                        Anterior
                    </button>

                    {Array.from(
                        { length: totalPaginas },
                        (_, index) => index + 1
                    ).map((pagina) => (
                        <button
                            key={pagina}
                            onClick={() => mudarPagina(pagina)}
                            className={
                                paginaAtual === pagina
                                    ? styles.paginaAtiva
                                    : ""
                            }
                        >
                            {pagina}
                        </button>
                    ))}

                    <button
                        onClick={() => mudarPagina(paginaAtual + 1)}
                        disabled={paginaAtual === totalPaginas || totalPaginas === 0}
                    >
                        Próxima
                    </button>
                </div>
            </div>

        </>
    );
}
