
"use client";

import styles from "./tabela.module.css";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSliders } from "@fortawesome/free-solid-svg-icons";

import { useEffect, useState } from "react";

import Acoes from "../modals/acoes/acoes";
import Cadastro from "../modals/cadastro";
import Notificacao from "../notificacao/notificacao";

import { useEmpresas } from "@/hooks/useEmpresas";

import type { IEmpresa } from "@/interfaces/IEmpresa";
import type { EmpresaRequest } from "@/types/empresa";

import {
    cadastrarEmpresa,
    editarEmpresa,
    inativarEmpresa as inativarEmpresaAPI,
    reativarEmpresa as reativarEmpresaAPI
} from "@/services/empresaService";

interface TabelaEmpresaProps {
    pesquisa: string;
}

export default function TabelaEmpresas({ pesquisa }: TabelaEmpresaProps) {

    const {
        empresas,
        carregando,
        erro,
        atualizarEmpresas
    } = useEmpresas();

    const [paginaAtual, setPaginaAtual] = useState(1);

    const [empresaSelecionada, setEmpresaSelecionada] =
        useState<IEmpresa | null>(null);

    const [empresaEmEdicao, setEmpresaEmEdicao] =
        useState<IEmpresa | null>(null);

    const [notificacao, setNotificacao] = useState<{
        titulo: string;
        mensagem: string;
    } | null>(null);

    // FILTRAGEM E ORDENAÇÃO

    const empresasFiltradas = empresas
        .filter((empresa) => {
            const termo = pesquisa.toLowerCase().trim();

            return (
                empresa.cnpj.includes(termo) ||
                empresa.razaoSocial.toLowerCase().includes(termo) ||
                empresa.auditor?.nome.toLowerCase().includes(termo) ||
                empresa.gerente?.nome.toLowerCase().includes(termo) ||
                empresa.rede?.toLowerCase().includes(termo) ||
                empresa.cidade?.toLowerCase().includes(termo) ||
                empresa.uf?.toLowerCase().includes(termo) ||
                empresa.codigoErp?.toLowerCase().includes(termo)
            );
        })
        .sort((a, b) => {
            const status = Number(b.status) - Number(a.status);

            if (status !== 0) return status;

            return a.razaoSocial.localeCompare(b.razaoSocial, "pt-BR");
        });


    // PAGINAÇÃO
    const itensPorPagina = 7;

    const totalPaginas = Math.ceil(
        empresasFiltradas.length / itensPorPagina
    );

    const indiceInicial = (paginaAtual - 1) * itensPorPagina;

    const empresasPaginadas = empresasFiltradas.slice(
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

    // CADASTRAR OU EDITAR EMPRESA
    async function salvarEmpresa(dados: EmpresaRequest) {
        try {
            if (empresaEmEdicao) {
                await editarEmpresa(empresaEmEdicao.lojaId, dados);

                setNotificacao({
                    titulo: "Sucesso",
                    mensagem: "Empresa atualizada com sucesso!"
                });
            } else {
                await cadastrarEmpresa(dados);

                setNotificacao({
                    titulo: "Sucesso",
                    mensagem: "Empresa cadastrada com sucesso!"
                });
            }

            setEmpresaEmEdicao(null);

            await atualizarEmpresas();

        } catch (error) {
            console.error("Erro ao salvar empresa:", error);

            setNotificacao({
                titulo: "Erro",
                mensagem: "Não foi possível salvar a empresa."
            });

            throw error;
        }
    }

    // INATIVAR EMPRESA
    async function inativarEmpresa(empresa: IEmpresa) {
        const confirmar = window.confirm(
            `Deseja realmente inativar a empresa ${empresa.razaoSocial}?`
        );

        if (!confirmar) return;

        try {
            await inativarEmpresaAPI(empresa.lojaId);

            setEmpresaSelecionada(null);

            setNotificacao({
                titulo: "Sucesso",
                mensagem: `A empresa ${empresa.razaoSocial} foi inativada com sucesso!`
            });

            await atualizarEmpresas();

        } catch (error) {
            console.error("Erro ao inativar empresa:", error);

            setNotificacao({
                titulo: "Erro",
                mensagem: "Não foi possível inativar a empresa."
            });
        }
    }

    // REATIVAR EMPRESA
    async function reativarEmpresa(empresa: IEmpresa) {
        const confirmar = window.confirm(
            `Deseja realmente reativar a empresa ${empresa.razaoSocial}?`
        );

        if (!confirmar) return;

        try {
            await reativarEmpresaAPI(empresa.lojaId);

            setEmpresaSelecionada(null);

            setNotificacao({
                titulo: "Sucesso",
                mensagem: `A empresa ${empresa.razaoSocial} foi reativada com sucesso!`
            });

            await atualizarEmpresas();

        } catch (error) {
            console.error("Erro ao reativar empresa:", error);

            setNotificacao({
                titulo: "Erro",
                mensagem: "Não foi possível reativar a empresa."
            });
        }
    }

    return (
        <>
            <table className={styles.tabela}>
                <thead>
                    <tr>
                        <th>CNPJ DA EMPRESA</th>
                        <th>NOME DA EMPRESA</th>
                        <th>AUDITOR RESPONSÁVEL</th>
                        <th>AÇÕES</th>
                    </tr>
                </thead>

                <tbody>
                    {carregando && (
                        <tr>
                            <td colSpan={4}>Carregando empresas...</td>
                        </tr>
                    )}

                    {!carregando && erro && (
                        <tr>
                            <td colSpan={4}>{erro}</td>
                        </tr>
                    )}

                    {!carregando && !erro && empresasPaginadas.length === 0 && (
                        <tr>
                            <td colSpan={4}>
                                Nenhuma empresa encontrada.
                            </td>
                        </tr>
                    )}

                    {!carregando && !erro && empresasPaginadas.map((empresa) => (
                        <tr
                            key={empresa.lojaId}
                            className={!empresa.status ? styles.inativado : ""}
                        >
                            <td>{empresa.cnpj}</td>

                            <td>{empresa.razaoSocial}</td>

                            <td>
                                {empresa.auditor?.nome ?? "Não atribuído"}
                            </td>

                            <td>
                                <div className={styles.containerAcoes}>
                                    <button
                                        type="button"
                                        className={styles.botaoAcao}
                                        aria-label={`Configurar ${empresa.razaoSocial}`}
                                        title="Configurar empresa"
                                        onClick={() =>
                                            setEmpresaSelecionada(
                                                empresaSelecionada?.lojaId === empresa.lojaId
                                                    ? null
                                                    : empresa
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

                                    {empresaSelecionada?.lojaId === empresa.lojaId && (
                                        <Acoes
                                            ativo={empresa.status}
                                            onFechar={() => setEmpresaSelecionada(null)}
                                            onEditar={() => {
                                                setEmpresaEmEdicao(empresa);
                                                setEmpresaSelecionada(null);
                                            }}
                                            onInativar={() => inativarEmpresa(empresa)}
                                            onReativar={() => reativarEmpresa(empresa)}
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
                    {empresasFiltradas.length === 0 ? 0 : indiceInicial + 1}
                    {" "}até{" "}
                    {Math.min(
                        indiceInicial + itensPorPagina,
                        empresasFiltradas.length
                    )}
                    {" "}de {empresasFiltradas.length} empresas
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
            {empresaEmEdicao && (
                <Cadastro
                    tipo="empresa"
                    modo="editar"
                    dados={empresaEmEdicao}
                    onSalvar={salvarEmpresa}
                    onFechar={() => setEmpresaEmEdicao(null)}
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
