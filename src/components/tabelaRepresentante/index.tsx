"use client";
import styles from "./tabela.module.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSliders } from "@fortawesome/free-solid-svg-icons";
import { useEffect, useState } from "react";
import Acoes from "../modals/acoes/acoes";
import Cadastro from "../modals/cadastro";
import Notificacao from "../notificacao/notificacao";


interface TabelaRepresentanteProps {
    pesquisa: string;
}

export default function TabelaRepresentantes({
    pesquisa
}: TabelaRepresentanteProps) {

    const [representantes, setRepresentantes] = useState([
        { id: "12345675", nome: "Léo Stronda", empresa: "Bom Preco", ativo: true },
        { id: "12345621", nome: "Thiago Alcantara", empresa: "Santa Clara", ativo: true },
        { id: "12345234", nome: "Albert Eistein", empresa: "M&M", ativo: true },
        { id: "12321345", nome: "Péricles", empresa: "Até que durou", ativo: true },
        { id: "12321331", nome: "Cristiano Ronaldo", empresa: "Empório Lusitano", ativo: true },
        { id: "12141425", nome: "Lionel Messi", empresa: "Rincón Argentino", ativo: true },
        { id: "12414415", nome: "Samanta Nascimento", empresa: "SENAI", ativo: true },
        { id: "12321346", nome: "Osmar Stabile", empresa: "Corinthians", ativo: true },
        { id: "13315013", nome: "Roberto de Oliveira", empresa: "Boa resenha", ativo: true },
        { id: "99999999", nome: "Roberto da silva", empresa: "Bem barato", ativo: true },
    ]);

    const representantesFiltrados = representantes
        .filter((representante) => {
            const termo = pesquisa.toLowerCase().trim();

            return (
                representante.id.includes(termo) ||
                representante.nome.toLowerCase().includes(termo) ||
                representante.empresa.toLowerCase().includes(termo)
            );
        })
        .sort((a, b) => Number(b.ativo) - Number(a.ativo));

    const [paginaAtual, setPaginaAtual] = useState(1);

    const itensPorPagina = 7;

    const totalPaginas = Math.ceil(
        representantesFiltrados.length / itensPorPagina
    );

    const indiceInicial = (paginaAtual - 1) * itensPorPagina;

    const representantesPaginados = representantesFiltrados.slice(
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

    const [representanteSelecionado, setRepresentanteSelecionado] =
        useState<typeof representantes[number] | null>(null);

    const [representanteEmEdicao, setRepresentanteEmEdicao] =
        useState<typeof representantes[number] | null>(null);

    const [notificacao, setNotificacao] = useState<{
        titulo: string;
        mensagem: string;
    } | null>(null);

    function inativarRepresentante(
        representante: typeof representantes[number]
    ) {
        const confirmar = window.confirm(
            `Deseja realmente inativar o representante ${representante.nome}?`
        );

        if (!confirmar) return;

        setRepresentantes((atual) =>
            atual.map((item) =>
                item.id === representante.id
                    ? { ...item, ativo: false }
                    : item
            )
        );

        setRepresentanteSelecionado(null);

        setNotificacao({
            titulo: "Sucesso",
            mensagem: `O representante ${representante.nome} foi inativado com sucesso!`,
        });
    }

    function reativarRepresentante(
        representante: typeof representantes[number]
    ) {
        const confirmar = window.confirm(
            `Deseja realmente reativar o representante ${representante.nome}?`
        );

        if (!confirmar) return;

        setRepresentantes((atual) =>
            atual.map((item) =>
                item.id === representante.id
                    ? { ...item, ativo: true }
                    : item
            )
        );

        setRepresentanteSelecionado(null);

        setNotificacao({
            titulo: "Sucesso",
            mensagem: `O representante ${representante.nome} foi reativado com sucesso!`,
        });
    }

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
                        <tr
                            key={representante.id}
                            className={!representante.ativo ? styles.inativado : ""}
                        >
                            <td>{representante.id}</td>
                            <td>{representante.nome}</td>
                            <td>{representante.empresa}</td>

                            <td>
                                <div className={styles.containerAcoes}>
                                    <button
                                        type="button"
                                        className={styles.botaoAcao}
                                        aria-label={`Configurar ${representante.nome}`}
                                        title="Configurar representante"
                                        onClick={() =>
                                            setRepresentanteSelecionado(
                                                representanteSelecionado?.id === representante.id
                                                    ? null
                                                    : representante
                                            )
                                        }
                                    >
                                        <span className={styles.spanAcoes}>
                                            <FontAwesomeIcon
                                                icon={faSliders}
                                                size="1x"
                                            />
                                        </span>
                                    </button>

                                    {representanteSelecionado?.id === representante.id && (

                                        <Acoes
                                            ativo={representante.ativo}
                                            onFechar={() => setRepresentanteSelecionado(null)}

                                            onEditar={() => {
                                                setRepresentanteEmEdicao(representante);
                                                setRepresentanteSelecionado(null);
                                            }}

                                            onInativar={() => inativarRepresentante(representante)}

                                            onReativar={() => reativarRepresentante(representante)}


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
                    Mostrando{" "}
                    {representantesFiltrados.length === 0 ? 0 : indiceInicial + 1}
                    {" "}até{" "}
                    {Math.min(
                        indiceInicial + itensPorPagina,
                        representantesFiltrados.length
                    )}
                    {" "}de {representantesFiltrados.length} representantes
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
                        disabled={
                            paginaAtual === totalPaginas ||
                            totalPaginas === 0
                        }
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

            {notificacao && (
                <Notificacao
                    titulo={notificacao.titulo}
                    mensagem={notificacao.mensagem}
                    duracao={6000}
                    onFechar={() => setNotificacao(null)}
                />
            )}
        </>
    );
}
