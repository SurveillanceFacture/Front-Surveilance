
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
import type { RepresentanteRequest } from "@/types/representante";

import {
    editarRepresentante,
    inativarRepresentante as inativarRepresentanteAPI,
    reativarRepresentante as reativarRepresentanteAPI
} from "@/services/representanteService";

interface TabelaRepresentantesProps {
    pesquisa: string;
}

export default function TabelaRepresentantes({
    pesquisa
}: TabelaRepresentantesProps) {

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

    // FILTRAGEM E ORDENAÇÃO
    const representantesFiltrados = representantes
        .filter((representante) => {
            const nome = representante.nome.toLowerCase();
            const empresa = representante.empresa.toLowerCase();
            const tipo = representante.tipo.toLowerCase();

            return (
                nome.includes(pesquisa.toLowerCase()) ||
                empresa.includes(pesquisa.toLowerCase()) ||
                tipo.includes(pesquisa.toLowerCase())
            );
        })
        .sort((a, b) => {
            // Ativos primeiro, inativos por último
            const status = Number(b.ativo) - Number(a.ativo);

            if (status !== 0) return status;

            // Ordem alfabética
            const nome = a.nome.localeCompare(b.nome, "pt-BR");
            if (nome !== 0) return nome;

            const empresa = a.empresa.localeCompare(b.empresa, "pt-BR");
            if (empresa !== 0) return empresa;

            return a.tipo.localeCompare(b.tipo, "pt-BR");
        });

    // PAGINAÇÃO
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

    // REINICIA A PAGINAÇÃO AO PESQUISAR
    useEffect(() => {
        setPaginaAtual(1);
    }, [pesquisa]);

    // CORRIGE A PÁGINA APÓS ALTERAÇÕES NA LISTAGEM
    useEffect(() => {
        if (paginaAtual > totalPaginas && totalPaginas > 0) {
            setPaginaAtual(totalPaginas);
        }

        if (totalPaginas === 0 && paginaAtual !== 1) {
            setPaginaAtual(1);
        }
    }, [paginaAtual, totalPaginas]);

    // EDITAR REPRESENTANTE
    async function salvarEdicao(dados: RepresentanteRequest) {
        if (!representanteEmEdicao) return;

        try {
            await editarRepresentante(
                representanteEmEdicao.usuarioId,
                dados
            );

            setNotificacao({
                titulo: "Sucesso",
                mensagem: "Representante atualizado com sucesso!"
            });

            setRepresentanteEmEdicao(null);

            await atualizarRepresentantes();

        } catch (error) {
            console.error("Erro ao editar representante:", error);

            setNotificacao({
                titulo: "Erro",
                mensagem: "Não foi possível atualizar o representante."
            });

            throw error;
        }
    }

    // INATIVAR REPRESENTANTE
    async function inativarRepresentante(
        representante: IRepresentanteTabela
    ) {
        const confirmar = window.confirm(
            `Deseja realmente inativar o representante ${representante.nome}?`
        );

        if (!confirmar) return;

        try {
            await inativarRepresentanteAPI(representante.usuarioId);

            setRepresentanteSelecionado(null);

            setNotificacao({
                titulo: "Sucesso",
                mensagem: `O representante ${representante.nome} foi inativado com sucesso!`
            });

            await atualizarRepresentantes();

        } catch (error) {
            console.error("Erro ao inativar representante:", error);

            setNotificacao({
                titulo: "Erro",
                mensagem: "Não foi possível inativar o representante."
            });
        }
    }

    // REATIVAR REPRESENTANTE
    async function reativarRepresentante(
        representante: IRepresentanteTabela
    ) {
        const confirmar = window.confirm(
            `Deseja realmente reativar o representante ${representante.nome}?`
        );

        if (!confirmar) return;

        try {
            await reativarRepresentanteAPI(representante.usuarioId);

            setRepresentanteSelecionado(null);

            setNotificacao({
                titulo: "Sucesso",
                mensagem: `O representante ${representante.nome} foi reativado com sucesso!`
            });

            await atualizarRepresentantes();

        } catch (error) {
            console.error("Erro ao reativar representante:", error);

            setNotificacao({
                titulo: "Erro",
                mensagem: "Não foi possível reativar o representante."
            });
        }
    }

    return (
        <>
            <table className={styles.tabela}>
                <thead>
                    <tr>
                        <th>NOME DO REPRESENTANTE</th>
                        <th>EMPRESA</th>
                        <th>TIPO DO REPRESENTANTE</th>
                        <th>AÇÕES</th>
                    </tr>
                </thead>

                <tbody>
                    {carregando && (
                        <tr>
                            <td colSpan={4}>
                                Carregando representantes...
                            </td>
                        </tr>
                    )}

                    {!carregando && erro && (
                        <tr>
                            <td colSpan={4}>
                                {erro}
                            </td>
                        </tr>
                    )}

                    {!carregando && !erro && representantesPaginados.length === 0 && (
                        <tr>
                            <td colSpan={4}>
                                Nenhum representante encontrado.
                            </td>
                        </tr>
                    )}

                    {!carregando && !erro && representantesPaginados.map((representante) => (
                        <tr
                            key={representante.usuarioId}
                            className={!representante.ativo ? styles.inativado : ""}
                        >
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
                    ))}
                </tbody>
            </table>

            {/* PAGINAÇÃO */}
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

            {/* MODAL DE EDIÇÃO */}
            {representanteEmEdicao && (
                <Cadastro
                    tipo="representante"
                    modo="editar"
                    dados={representanteEmEdicao}
                    onSalvar={salvarEdicao}
                    onFechar={() => setRepresentanteEmEdicao(null)}
                />
            )}

            {/* NOTIFICAÇÃO */}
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
