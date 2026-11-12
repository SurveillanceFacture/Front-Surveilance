"use client"
import styles from "./tabela.module.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSliders } from "@fortawesome/free-solid-svg-icons";
import { useEffect, useState } from "react";
import Acoes from "../modals/acoes/acoes";
import Cadastro from "../modals/cadastro";

interface TabelaRepresentanteProps {
    pesquisa: string;
}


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

export default function TabelaRepresentantes({ pesquisa }: TabelaRepresentanteProps) {

    const representantesFiltradas = representantes.filter((representante) => {
        const termo = pesquisa.toLowerCase().trim();

        return (
            representante.id.toLocaleLowerCase().includes(termo) ||
            representante.nome.toLocaleLowerCase().includes(termo) ||
            representante.empresa.toLocaleLowerCase().includes(termo)
        );
    });


    const [paginaAtual, setPaginaAtual] = useState(1);

    const itensPorPagina = 7;

    const totalPaginas = Math.ceil(
        representantesFiltradas.length / itensPorPagina
    );

    const indiceInicial = (paginaAtual - 1) * itensPorPagina;

    const representantesPaginados = representantesFiltradas.slice(
        indiceInicial,
        indiceInicial + itensPorPagina
    );

    function mudarPagina(pagina: number) {
        if (pagina >= 1 && pagina <= totalPaginas) {
            setPaginaAtual(pagina);
        }
    }

    useEffect(() => {
        setPaginaAtual(1);
    }, [pesquisa]);

    const [representanteSelecionado, setRepresentanteSelecionado] = useState<typeof representantes[number] | null>(null);
    const [representanteEmEdicao, setRepresentanteEmEdicao] = useState<typeof representantes[number] | null>(null);
    
    return (
        <>
            <table className={styles.tabela}>
                <thead>
                    <tr>
                        <th>ID DO REPRESENTANTE</th>
                        <th>NOME DO REPRESENTANTE</th>
                        <th>EMPRESA</th>
                        <th>AÇÕES</th>
                    </tr>
                </thead>

                <tbody>
                    {representantesPaginados.map((representante) => (
                        <tr key={Number(representante.id)}>
                            <td>{representante.id}</td>
                            <td>{representante.nome}</td>
                            <td>{representante.empresa}</td>

                            <td>
                                <div className={styles.containerAcoes}>
                                    <button
                                        type="button"
                                        className={styles.botaoAcao}
                                        aria-label={`Configurar ${representante.nome}`}
                                        title="Configurar empresa"
                                        onClick={() =>
                                            setRepresentanteSelecionado(
                                                representanteSelecionado?.id === representante.id
                                                    ? null
                                                    : representante
                                            )
                                        }
                                    >
                                        <span className={styles.spanAcoes}>
                                            <FontAwesomeIcon icon={faSliders} size="1x" />
                                        </span>
                                    </button>

                                    {representanteSelecionado?.id === representante.id && (
                                        <Acoes
                                            onFechar={() => setRepresentanteSelecionado(null)}
                                            onEditar={() => {
                                                setRepresentanteEmEdicao(representante);
                                                setRepresentanteSelecionado(null);
                                            }}
                                        />
                                    )}
                                </div>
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

            {representanteEmEdicao && (
                <Cadastro
                    tipo="representante"
                    modo="editar"
                    dados={representanteEmEdicao}
                    onFechar={() => setRepresentanteEmEdicao(null)}
                />
            )}

        </>
    );
}