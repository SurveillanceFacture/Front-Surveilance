"use client"
import styles from "./tabela.module.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSliders } from "@fortawesome/free-solid-svg-icons";
import { useState } from "react";

const representantes = [
    { id: "123455", nome: "Roberto da Silva", empresa: "Boa noite Cinderela" },
    { id: "123453", nome: "Roberto da Silva", empresa: "Boa noite Cinderela" },
    { id: "123452", nome: "Roberto da Silva", empresa: "Boa noite Cinderela" },
    { id: "123458", nome: "Roberto da Silva", empresa: "Boa noite Cinderela" },
    { id: "123477", nome: "Roberto da Silva", empresa: "Boa noite Cinderela" },
    { id: "123464", nome: "Roberto da Silva", empresa: "Boa noite Cinderela" },
    { id: "123443", nome: "Roberto da Silva", empresa: "Boa noite Cinderela" },
    { id: "123413", nome: "Roberto da Silva", empresa: "Boa noite Cinderela" },
    { id: "123457", nome: "Roberto da Silva", empresa: "Boa noite Cinderela" },
];

export default function TabelaRepresentantes() {
    const [paginaAtual, setPaginaAtual] = useState(1);

    const itensPorPagina = 7;

    const totalPaginas = Math.ceil(representantes.length / itensPorPagina);

    const indiceInicial = (paginaAtual - 1) * itensPorPagina;

    const representantesPaginadas = representantes.slice(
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
                    {representantesPaginadas.map((representante) => (
                        <tr key={Number(representante.id)}>
                            <td>{representante.id}</td>
                            <td>{representante.nome}</td>
                            <td>{representante.empresa}</td>

                            <td>
                                <button
                                    className={styles.botaoAcao}
                                    aria-label={`Configurar ${representante.nome}`}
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
                    Mostrando {representantes.length === 0 ? 0 : indiceInicial + 1}
                    {" "}até {Math.min(indiceInicial + itensPorPagina, representantes.length)}
                    {" "}de {representantes.length} empresas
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