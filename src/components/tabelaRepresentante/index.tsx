
"use client";

import styles from "./tabela.module.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSliders } from "@fortawesome/free-solid-svg-icons";
import { useEffect, useState } from "react";

import Acoes from "../modals/acoes/acoes";
import Cadastro from "../modals/cadastro";
import Notificacao from "../notificacao/notificacao";

import { useRepresentantes } from "@/hooks/useRepresentantes";
import type { IRepresentanteTabela } from "@/interfaces/IRepresentante";

import {
    editarRepresentante,
    inativarRepresentante as inativarRepresentanteAPI,
    reativarRepresentante as reativarRepresentanteAPI
} from "@/services/representanteService";

import type { RepresentanteRequest } from "@/types/representante";

interface TabelaRepresentantesProps {
    pesquisa: string;
}

const TabelaRepresentantes = ({
    pesquisa
}: TabelaRepresentantesProps) => {

    const {
        representantes,
        carregando,
        erro,
        atualizarRepresentantes
    } = useRepresentantes();

    const [paginaAtual, setPaginaAtual] = useState(1);

    const [representanteSelecionado, setRepresentanteSelecionado] =
        useState<IRepresentanteTabela | null>(null);

    const [representanteEmEdicao, setRepresentanteEmEdicao] =
        useState<IRepresentanteTabela | null>(null);

    const [notificacao, setNotificacao] = useState<{
        titulo: string;
        mensagem: string;
    } | null>(null);

    const itensPorPagina = 7;

    // Pesquisa e ordenação
    const representantesFiltrados = representantes
        .filter((representante) => {
            const termo = pesquisa.toLowerCase().trim();

            return (
                representante.nome.toLowerCase().includes(termo) ||
                representante.empresa.toLowerCase().includes(termo) ||
                representante.tipo.toLowerCase().includes(termo)
            );
        })
        .sort((a, b) => {
            const nomeA = a.nome.localeCompare(b.nome, "pt-BR");
            const empresaA = a.empresa.localeCompare(b.empresa, "pt-BR");
            const tipoA = a.tipo.localeCompare(b.tipo, "pt-BR");

            return nomeA || empresaA || tipoA;
        });

    // Paginação
    const totalPaginas = Math.ceil(
        representantesFiltrados.length / itensPorPagina
    );

    const indiceInicial = (paginaAtual - 1) * itensPorPagina;

    const representantesPaginados = representantesFiltrados.slice(
        indiceInicial,
        indiceInicial + itensPorPagina
    );

    // Voltar para a primeira página ao pesquisar
    useEffect(() => {
        setPaginaAtual(1);
    }, [pesquisa]);

    // Corrigir página caso a quantidade de registros diminua
    useEffect(() => {
        if (totalPaginas > 0 && paginaAtual > totalPaginas) {
            setPaginaAtual(totalPaginas);
        }
    }, [totalPaginas, paginaAtual]);

    // Editar representante
    async function salvarEdicao(dados: RepresentanteRequest) {
        if (!representanteEmEdicao) return;

        await editarRepresentante(
            representanteEmEdicao.usuarioId,
            dados
        );

        setRepresentanteEmEdicao(null);

        await atualizarRepresentantes();

        setNotificacao({
            titulo: "Representante atualizado",
            mensagem: `${dados.nomeUsuario} foi atualizado com sucesso.`
        });
    }

    // Inativar representante
    async function inativarRepresentante(
        representante: IRepresentanteTabela
    ) {
        try {
            await inativarRepresentanteAPI(representante.usuarioId);

            setRepresentanteSelecionado(null);

            await atualizarRepresentantes();

            setNotificacao({
                titulo: "Representante inativado",
                mensagem: `${representante.nome} foi inativado com sucesso.`
            });

        } catch (error: any) {
            console.error("Erro ao inativar representante:", error);

            setNotificacao({
                titulo: "Erro ao inativar",
                mensagem:
                    error.response?.data?.detail ||
                    "Não foi possível inativar o representante."
            });
        }
    }

    // Reativar representante
    async function reativarRepresentante(
        representante: IRepresentanteTabela
    ) {
        try {
            await reativarRepresentanteAPI(representante.usuarioId);

            setRepresentanteSelecionado(null);

            await atualizarRepresentantes();

            setNotificacao({
                titulo: "Representante reativado",
                mensagem: `${representante.nome} foi reativado com sucesso.`
            });

        } catch (error: any) {
            console.error("Erro ao reativar representante:", error);

            setNotificacao({
                titulo: "Erro ao reativar",
                mensagem:
                    error.response?.data?.detail ||
                    "Não foi possível reativar o representante."
            });
        }
    }

    // Carregamento
    if (carregando) {
        return <p>Carregando representantes...</p>;
    }

    // Erro
    if (erro) {
        return <p>Erro ao carregar representantes: {erro}</p>;
    }

    return (
        <>
            <div className={styles.containerTabela}>
                <table className={styles.tabela}>
                    <thead>
                        <tr>
                            <th>Nome do Representante</th>
                            <th>Empresa</th>
                            <th>Tipo do Representante</th>
                            <th>Ações</th>
                        </tr>
                    </thead>

                    <tbody>
                        {representantesPaginados.length > 0 ? (
                            representantesPaginados.map((representante) => (
                                <tr key={representante.usuarioId}>
                                    <td>{representante.nome}</td>

                                    <td>{representante.empresa}</td>

                                    <td>{representante.tipo}</td>

                                    <td>
                                        <div className={styles.containerAcoes}>
                                            <button
                                                type="button"
                                                className={styles.botaoAcao}
                                                aria-label={`Configurar ${representante.nome}`}
                                                title="Configurar representante"
                                                onClick={() =>
                                                    setRepresentanteSelecionado(
                                                        representanteSelecionado?.usuarioId === representante.usuarioId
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

                                            {representanteSelecionado?.usuarioId === representante.usuarioId && (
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
                            ))
                        ) : (
                            <tr>
                                <td colSpan={4}>
                                    Nenhum representante encontrado.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>

                {/* Paginação */}
                {totalPaginas > 1 && (
                    <div className={styles.paginacao}>
                        <button
                            type="button"
                            disabled={paginaAtual === 1}
                            onClick={() =>
                                setPaginaAtual((pagina) => pagina - 1)
                            }
                        >
                            Anterior
                        </button>

                        <span>
                            Página {paginaAtual} de {totalPaginas}
                        </span>

                        <button
                            type="button"
                            disabled={paginaAtual === totalPaginas}
                            onClick={() =>
                                setPaginaAtual((pagina) => pagina + 1)
                            }
                        >
                            Próxima
                        </button>
                    </div>
                )}
            </div>

            {/* Modal de edição */}
            {representanteEmEdicao && (
                <Cadastro
                    tipo="representante"
                    modo="editar"
                    dados={representanteEmEdicao}
                    onFechar={() => setRepresentanteEmEdicao(null)}
                    onSalvar={salvarEdicao}
                />
            )}

            {/* Notificação */}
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
};

export default TabelaRepresentantes;
