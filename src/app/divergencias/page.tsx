
"use client";

import DefaultLayout from "@/components/layout/DefaultLayout";
import IdentificacaoLoja from "@/components/layout/IdentificacaoLoja";
import FiltroGravidade from "@/components/filtroGravidade";
import { useEffect, useMemo, useRef, useState } from "react";

import { useUser } from "@/contexts/UserContext";

import {
    faBuilding,
    faAnglesLeft,
    faAngleLeft,
    faAngleRight,
    faAnglesRight,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import {
    useDivergencias,
    moeda,
    chaveCurta,
    nomeGravidade,
    classeGravidade,
    nomeStatus,
    classeStatus,
    nomeTipoDivergencia,
    montarPaginas,
    formatarDiferenca,
    formatarValorCampo,
} from "@/hooks/useDivergencias";

import type {
    GravidadeDivergencia,
} from "@/types/divergencias";

import "./DivergenciasXml.css";

const POR_PAGINA_MIN = 6;
const POR_PAGINA_MAX = 30;
const ALTURA_LINHA_PADRAO = 77;

type CampoOrdenacao = "gravidade" | "tipo" | "chave" | "item" | "impacto";
type DirecaoOrdenacao = "asc" | "desc";

const ORDEM_GRAVIDADE: Record<GravidadeDivergencia, number> = {
    Critica: 1,
    Alta: 2,
    Media: 3,
    Baixa: 4,
};

export default function DivergenciasXml() {
    const { user } = useUser();

    const perfil = (user?.role ?? "").trim().toLowerCase();
    const isAdministrador = perfil === "administrador";
    const isGerente = perfil === "gerente";

    const [campoOrdenacao, setCampoOrdenacao] =
        useState<CampoOrdenacao>("gravidade");
    const [direcaoOrdenacao, setDirecaoOrdenacao] =
        useState<DirecaoOrdenacao>("asc");

    const alternarOrdenacao = (campo: CampoOrdenacao) => {
        if (campoOrdenacao === campo) {
            setDirecaoOrdenacao((atual) =>
                atual === "asc" ? "desc" : "asc"
            );
            return;
        }

        setCampoOrdenacao(campo);
        setDirecaoOrdenacao("asc");
    };

    const {
        carregandoLojas,
        carregando,
        detalhe,
        selecionado,
        selecionadoId,
        visiveis,
        totalRegistros,
        resumo,
        carregandoDetalhe,
        processandoAcao,
        erroDetalhe,
        erroAcao,
        busca,
        gravidade,
        status,
        filtrosAbertos,
        filtrosAtivos,
        opcoesGravidade,
        opcoesStatus,
        paginaAtual,
        totalPaginas,
        modalAcao,
        observacao,
        copiado,
        setPagina,
        porPagina,
        setPorPagina,
        setSelecionadoId,
        setFiltrosAbertos,
        setObservacao,
        alterarBusca,
        alterarGravidade,
        alterarStatus,
        limparFiltros,
        iniciarAnalise,
        abrirModalAcao,
        fecharModalAcao,
        executarAcao,
        copiarChave,
        recarregarDetalhe,
    } = useDivergencias();

    const visiveisOrdenados = useMemo(() => {
        const itens = [...visiveis];

        itens.sort((a, b) => {
            let comparacao = 0;

            switch (campoOrdenacao) {
                case "gravidade":
                    comparacao =
                        ORDEM_GRAVIDADE[a.gravidade] -
                        ORDEM_GRAVIDADE[b.gravidade];
                    break;

                case "tipo": {
                    const tipoA = `${a.tipo ?? ""} ${a.campo ?? ""}`;
                    const tipoB = `${b.tipo ?? ""} ${b.campo ?? ""}`;
                    comparacao = tipoA.localeCompare(tipoB, "pt-BR");
                    break;
                }

                case "chave":
                    comparacao = (a.chaveAcesso ?? "").localeCompare(
                        b.chaveAcesso ?? "",
                        "pt-BR"
                    );
                    break;

                case "item":
                    comparacao = (a.numeroItem ?? 0) - (b.numeroItem ?? 0);
                    break;

                case "impacto": {
                    const valorA = a.impactoFinanceiro;
                    const valorB = b.impactoFinanceiro;

                    // Valores não informados permanecem no final em ambas as direções.
                    if (valorA == null && valorB == null) return 0;
                    if (valorA == null) return 1;
                    if (valorB == null) return -1;

                    comparacao = valorA - valorB;
                    break;
                }
            }

            return direcaoOrdenacao === "asc"
                ? comparacao
                : -comparacao;
        });

        return itens;
    }, [visiveis, campoOrdenacao, direcaoOrdenacao]);

    const renderizarCabecalho = (
        titulo: string,
        campo: CampoOrdenacao
    ) => {
        const ativo = campoOrdenacao === campo;
        const icone = !ativo
            ? "↕"
            : direcaoOrdenacao === "asc"
                ? "↑"
                : "↓";

        return (
            <th
                aria-sort={
                    ativo
                        ? direcaoOrdenacao === "asc"
                            ? "ascending"
                            : "descending"
                        : "none"
                }
            >
                <button
                    type="button"
                    className={`dx-ordenacao-btn ${ativo ? "ativo" : ""}`}
                    onClick={() => alternarOrdenacao(campo)}
                >
                    <span>{titulo}</span>
                    <span className="dx-ordenacao-icone" aria-hidden="true">
                        {icone}
                    </span>
                </button>
            </th>
        );
    };

    const inicio =
        totalRegistros === 0
            ? 0
            : (paginaAtual - 1) * porPagina + 1;

    const fim =
        totalRegistros === 0
            ? 0
            : inicio + visiveis.length - 1;

    // Ajusta o nº de linhas por página para a tabela ficar da altura do painel
    // de detalhes. Mede só uma vez por montagem (e no resize), para não
    // refazer a consulta a cada seleção, já que a altura do painel varia.
    const painelRef = useRef<HTMLElement>(null);
    const tabelaCardRef = useRef<HTMLDivElement>(null);
    const jaMediu = useRef(false);
    const porPaginaRef = useRef(porPagina);

    // Mantém o ref em dia sem escrever nele durante o render.
    useEffect(() => {
        porPaginaRef.current = porPagina;
    }, [porPagina]);

    useEffect(() => {
        // Retorna true quando conseguiu medir (a tela não estava em "carregando").
        const medir = (): boolean => {
            const painel = painelRef.current;
            const card = tabelaCardRef.current;
            if (!painel || !card) return false;

            // Abaixo de xl as colunas empilham: volta ao tamanho mínimo.
            if (!window.matchMedia("(min-width: 1200px)").matches) {
                if (porPaginaRef.current !== POR_PAGINA_MIN) {
                    setPagina(1);
                    setPorPagina(POR_PAGINA_MIN);
                }
                return true;
            }

            const cabecalho = card.querySelector("thead")?.getBoundingClientRect().height ?? 0;
            const rodape = card.querySelector(".dx-rodape")?.getBoundingClientRect().height ?? 0;
            const linha =
                card.querySelector("tbody tr:not(:has(.dx-vazio))")?.getBoundingClientRect().height ||
                ALTURA_LINHA_PADRAO;

            const disponivel = painel.getBoundingClientRect().height - cabecalho - rodape;
            const linhas = Math.floor(disponivel / linha);
            const novo = Math.min(POR_PAGINA_MAX, Math.max(POR_PAGINA_MIN, linhas));

            if (porPaginaRef.current !== novo) {
                setPagina(1);
                setPorPagina(novo);
            }

            return true;
        };

        // Só mede quando o painel já tem o detalhe carregado.
        if (!jaMediu.current && selecionado && detalhe && !carregandoDetalhe) {
            jaMediu.current = medir();
        }

        let timer: ReturnType<typeof setTimeout>;
        const aoRedimensionar = () => {
            clearTimeout(timer);
            timer = setTimeout(medir, 250);
        };

        window.addEventListener("resize", aoRedimensionar);
        return () => {
            clearTimeout(timer);
            window.removeEventListener("resize", aoRedimensionar);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selecionado, detalhe, carregandoDetalhe, carregando, carregandoLojas]);

    if (carregandoLojas || carregando) {
        return (
            <DefaultLayout>
                <div className="dx container-fluid py-4 px-4">
                    Carregando divergências...
                </div>
            </DefaultLayout>
        );
    }

    return (
        <DefaultLayout>
            <div className="dx container-fluid py-4 px-4">
                <div className="mb-4">
                    <h1 className="dx-titulo mb-2">
                        Divergências em XMLs fiscais
                    </h1>

                    <div className="dx-subtitulo d-flex align-items-center gap-2">
                        <FontAwesomeIcon icon={faBuilding} />
                        <IdentificacaoLoja />
                    </div>
                </div>

                {/* Aviso de modo de visualização */}
                {isAdministrador && (
                    <div
                        className="d-flex align-items-center gap-3 p-3 rounded-3 mb-4"
                        style={{
                            backgroundColor: "#F1EFE3",
                            border: "1px solid #D8CBAE",
                            borderLeft: "4px solid #0C3B2E",
                            color: "#0C3B2E",
                        }}
                        role="status"
                    >
                        <i
                            className="bi bi-eye-fill fs-4"
                            style={{ color: "#0C3B2E" }}
                        />

                        <div>
                            <strong>Modo de visualização</strong>

                            <div style={{ color: "#4A4A4A" }}>
                                Seu perfil de Administrador possui acesso
                                somente à visualização das informações desta
                                tela. As ações de alteração estão desabilitadas.
                            </div>
                        </div>
                    </div>
                )}
                {!isAdministrador && isGerente &&(
                                        <div
                        className="d-flex align-items-center gap-3 p-3 rounded-3 mb-4"
                        style={{
                            backgroundColor: "#F1EFE3",
                            border: "1px solid #D8CBAE",
                            borderLeft: "4px solid #0C3B2E",
                            color: "#0C3B2E",
                        }}
                        role="status"
                    >
                        <i
                            className="bi bi-eye-fill fs-4"
                            style={{ color: "#0C3B2E" }}
                        />

                        <div>
                            <strong>Modo de visualização</strong>

                            <div style={{ color: "#4A4A4A" }}>
                                Seu perfil de Gerente possui acesso
                                somente à visualização das informações desta
                                tela. As ações de alteração estão desabilitadas.
                            </div>
                        </div>
                    </div>
                                    )}



                {/* Cards de resumo */}
                <div className="row g-3 mb-4">
                    {resumo.map((item) => (
                        <div
                            className="col-6 col-lg-3"
                            key={item.rotulo}
                        >
                            <div className={`dx-resumo dx-resumo-${item.classe}`}>
                                <span className="dx-resumo-rotulo">
                                    {item.rotulo}
                                </span>

                                <strong className="dx-resumo-valor">
                                    {item.valor}
                                </strong>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Busca e filtros */}
                <div className="d-flex flex-wrap gap-3 mb-3">
                    <div className="dx-busca flex-grow-1">
                        <input
                            type="text"
                            value={busca}
                            onChange={(e) => alterarBusca(e.target.value)}
                            placeholder="Chave, código, EAN ou tipo de divergência"
                            className="form-control"
                        />

                        {busca && (
                            <button
                                type="button"
                                className="dx-busca-limpar"
                                onClick={() => alterarBusca("")}
                                aria-label="Limpar busca"
                            >
                                <i className="bi bi-x-lg"></i>
                            </button>
                        )}
                    </div>

                    <FiltroGravidade
                        valor={gravidade}
                        opcoes={opcoesGravidade}
                        onChange={alterarGravidade}
                    />

                    <button
                        type="button"
                        className={`btn dx-btn-filtros ${
                            filtrosAbertos ? "aberto" : ""
                        }`}
                        onClick={() => setFiltrosAbertos((v) => !v)}
                    >
                        <i className="bi bi-sliders me-2"></i>
                        Mais filtros
                    </button>
                </div>

                {/* Filtro de status */}
                {filtrosAbertos && (
                    <div className="dx-filtros-extra mb-3">
                        <div className="d-flex flex-wrap align-items-center gap-2">
                            <span className="dx-filtros-label">
                                Status
                            </span>

                            {opcoesStatus.map((op) => (
                                <button
                                    key={op}
                                    type="button"
                                    className={`dx-chip ${
                                        status === op ? "ativo" : ""
                                    }`}
                                    onClick={() => alterarStatus(op)}
                                >
                                    {op === "Todos"
                                        ? "Todos"
                                        : nomeStatus(op)}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Conteúdo principal */}
                <div className="row g-4 align-items-stretch">
                    {/* Tabela */}
                    <div className="col-12 col-xl-8">
                        <div className="dx-tabela-card" ref={tabelaCardRef}>
                            <div className="table-responsive">
                                <table className="dx-tabela">
                                    <thead>
                                    <tr>
                                        {renderizarCabecalho("Gravidade", "gravidade")}
                                        {renderizarCabecalho("Tipo · Campo", "tipo")}
                                        {renderizarCabecalho("Chave", "chave")}
                                        {renderizarCabecalho("Item", "item")}
                                        {renderizarCabecalho("Impacto financeiro", "impacto")}
                                    </tr>
                                    </thead>

                                    <tbody>
                                    {visiveis.length === 0 && (
                                        <tr>
                                            <td colSpan={5}>
                                                <div className="dx-vazio">
                                                    <i className="bi bi-inbox"></i>

                                                    <p className="mb-2">
                                                        Nenhuma divergência encontrada.
                                                    </p>

                                                    {filtrosAtivos && (
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm dx-btn-secundario"
                                                            onClick={limparFiltros}
                                                        >
                                                            Limpar filtros
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    )}

                                    {visiveisOrdenados.map((item) => (
                                        <tr
                                            key={item.divergenciaId}
                                            className={
                                                selecionadoId === item.divergenciaId
                                                    ? "selecionada"
                                                    : ""
                                            }
                                            onClick={() =>
                                                setSelecionadoId(
                                                    item.divergenciaId
                                                )
                                            }
                                        >
                                            <td>
                                                    <span
                                                        className={`dx-gravidade dx-gravidade-${classeGravidade(
                                                            item.gravidade
                                                        )}`}
                                                    >
                                                        <span className="dx-ponto"></span>
                                                        {nomeGravidade(item.gravidade)}
                                                    </span>
                                            </td>

                                            <td>
                                                <div className="dx-fornecedor">
                                                    {nomeTipoDivergencia(
                                                        item.tipo ?? ""
                                                    )}
                                                </div>

                                                <div className="dx-nf">
                                                    {item.campo ?? "Campo não informado"}
                                                </div>
                                            </td>

                                            <td className="dx-mono">
                                                {item.chaveAcesso
                                                    ? chaveCurta(item.chaveAcesso)
                                                    : "—"}
                                            </td>

                                            <td className="dx-mono">
                                                {item.numeroItem ?? "—"}
                                            </td>

                                            <td className="dx-mono">
                                                <div className="dx-impacto-valor">
                                                    {item.impactoFinanceiro == null
                                                        ? "Não informado"
                                                        : moeda(item.impactoFinanceiro)}
                                                </div>

                                                {item.impactoUnidades != null &&
                                                    item.impactoUnidades !== 0 && (
                                                        <small className="dx-impacto-unidades">
                                                            {item.impactoUnidades.toLocaleString(
                                                                "pt-BR"
                                                            )}{" "}
                                                            unidades
                                                        </small>
                                                    )}
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Paginação */}
                            <div className="dx-rodape d-flex flex-wrap justify-content-between align-items-center gap-2">
                                <span className="dx-rodape-texto">
                                    {totalRegistros === 0
                                        ? "0 resultados"
                                        : `${inicio}–${fim} de ${totalRegistros} resultados · página ${paginaAtual} de ${totalPaginas}`}
                                </span>

                                <div className="dx-paginacao d-flex align-items-center gap-1">
                                    <button
                                        type="button"
                                        className="dx-pag-btn dx-pag-seta"
                                        disabled={paginaAtual === 1}
                                        onClick={() => setPagina(1)}
                                        aria-label="Primeira página"
                                    >
                                        <FontAwesomeIcon icon={faAnglesLeft} />
                                    </button>

                                    <button
                                        type="button"
                                        className="dx-pag-btn dx-pag-seta"
                                        disabled={paginaAtual === 1}
                                        onClick={() => setPagina(paginaAtual - 1)}
                                        aria-label="Página anterior"
                                    >
                                        <FontAwesomeIcon icon={faAngleLeft} />
                                    </button>

                                    {montarPaginas(
                                        paginaAtual,
                                        totalPaginas
                                    ).map((p) =>
                                        typeof p === "number" ? (
                                            <button
                                                key={p}
                                                type="button"
                                                className={`dx-pag-btn ${
                                                    p === paginaAtual ? "ativo" : ""
                                                }`}
                                                onClick={() => setPagina(p)}
                                            >
                                                {p}
                                            </button>
                                        ) : (
                                            <span
                                                key={p}
                                                className="dx-pag-reticencias"
                                            >
                                                …
                                            </span>
                                        )
                                    )}

                                    <button
                                        type="button"
                                        className="dx-pag-btn dx-pag-seta"
                                        disabled={paginaAtual === totalPaginas}
                                        onClick={() => setPagina(paginaAtual + 1)}
                                        aria-label="Próxima página"
                                    >
                                        <FontAwesomeIcon icon={faAngleRight} />
                                    </button>

                                    <button
                                        type="button"
                                        className="dx-pag-btn dx-pag-seta"
                                        disabled={paginaAtual === totalPaginas}
                                        onClick={() => setPagina(totalPaginas)}
                                        aria-label="Última página"
                                    >
                                        <FontAwesomeIcon icon={faAnglesRight} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Painel de detalhes */}
                    <div className="col-12 col-xl-4">
                        <aside className="dx-detalhe" ref={painelRef}>
                            {carregandoDetalhe ? (
                                <div className="dx-vazio">
                                    <p className="mb-0">
                                        Carregando detalhes...
                                    </p>
                                </div>
                            ) : erroDetalhe ? (
                                <div className="dx-vazio">
                                    <p className="mb-2">
                                        {erroDetalhe}
                                    </p>

                                    <button
                                        type="button"
                                        className="btn btn-sm dx-btn-secundario"
                                        onClick={recarregarDetalhe}
                                    >
                                        Tentar novamente
                                    </button>
                                </div>
                            ) : selecionado && detalhe ? (
                                <>
                                    <div className="d-flex justify-content-between align-items-center mb-3">
                                        <span className="dx-detalhe-id">
                                            #{detalhe.codigo}
                                            {" · "}
                                            {nomeGravidade(detalhe.gravidade)}
                                        </span>

                                        <span
                                            className={`dx-status dx-status-${classeStatus(
                                                detalhe.status
                                            )}`}
                                        >
                                            {nomeStatus(detalhe.status)}
                                        </span>
                                    </div>

                                    <h2 className="dx-detalhe-titulo">
                                        {nomeTipoDivergencia(
                                            detalhe.tipo ?? ""
                                        )}
                                    </h2>

                                    <div className="dx-nf mb-4">
                                        Comparação #{detalhe.comparacaoId}
                                        {detalhe.numeroItem != null &&
                                            ` · Item ${detalhe.numeroItem}`}
                                    </div>

                                    {/* Valores XML e ERP */}
                                    <div className="dx-detalhe-valores">
                                        <div>
                                            <small>Valor no XML</small>
                                            <strong className="dx-diferenca-xml">
                                                {formatarValorCampo(
                                                    detalhe.campo ?? "",
                                                    detalhe.valorXml
                                                )}
                                            </strong>
                                        </div>

                                        <div>
                                            <small>Valor no ERP</small>
                                            <strong className="dx-diferenca-erp">
                                                {formatarValorCampo(
                                                    detalhe.campo ?? "",
                                                    detalhe.valorErp
                                                )}
                                            </strong>
                                        </div>
                                    </div>

                                    <div className="dx-linha dx-linha-simples">
                                        <span>Campo comparado</span>
                                        <strong>
                                            {detalhe.campo ?? "Não informado"}
                                        </strong>
                                    </div>

                                    <div className="dx-linha dx-linha-simples">
                                        <span>Diferença</span>
                                        <strong className="dx-diferenca">
                                            {formatarDiferenca(
                                                detalhe.campo ?? "",
                                                detalhe.valorXml,
                                                detalhe.valorErp
                                            )}
                                        </strong>
                                    </div>

                                    {/* Impactos */}
                                    <div className="dx-detalhe-info">
                                        <span>Impacto financeiro</span>
                                        <strong className="dx-impacto-valor">
                                            {detalhe.impactoFinanceiro == null
                                                ? "Não informado"
                                                : moeda(detalhe.impactoFinanceiro)}
                                        </strong>
                                    </div>

                                    <div className="dx-detalhe-info">
                                        <span>Impacto em unidades</span>
                                        <strong>
                                            {detalhe.impactoUnidades == null
                                                ? "Não informado"
                                                : `${detalhe.impactoUnidades.toLocaleString(
                                                    "pt-BR"
                                                )} unidades`}
                                        </strong>
                                    </div>

                                    {detalhe.porQueImporta && (
                                        <div className="dx-detalhe-info">
                                            <span>Por que isso importa?</span>
                                            <p>{detalhe.porQueImporta}</p>
                                        </div>
                                    )}

                                    <div className="dx-linha dx-linha-simples">
                                        <span>Código do produto</span>
                                        <strong>
                                            {detalhe.codigoProduto ?? "—"}
                                        </strong>
                                    </div>

                                    <div className="dx-linha dx-linha-simples">
                                        <span>EAN</span>
                                        <strong>
                                            {detalhe.ean ?? "—"}
                                        </strong>
                                    </div>

                                    <div className="dx-linha dx-linha-simples">
                                        <span>Chave de acesso</span>
                                        <strong className="dx-mono">
                                            {detalhe.chaveAcesso
                                                ? chaveCurta(detalhe.chaveAcesso)
                                                : "—"}
                                        </strong>
                                    </div>

                                    <div className="dx-linha dx-linha-simples">
                                        <span>Data da detecção</span>
                                        <strong>
                                            {detalhe.dataDeteccao
                                                ? new Date(
                                                    detalhe.dataDeteccao
                                                ).toLocaleDateString("pt-BR")
                                                : "—"}
                                        </strong>
                                    </div>

                                    <div className="dx-linha dx-linha-simples">
                                        <span>Nota fiscal</span>
                                        <strong>
                                            {detalhe.numeroNota} · Série{" "}
                                            {detalhe.serie}
                                        </strong>
                                    </div>

                                    <div className="dx-linha dx-linha-simples">
                                        <span>Emitente</span>
                                        <strong>
                                            {detalhe.nomeEmitente ?? "—"}
                                        </strong>
                                    </div>

                                    {/* Observação */}
                                    {detalhe.observacao && (
                                        <div className="mt-3">
                                            <span className="dx-filtros-label">
                                                Observação
                                            </span>

                                            <p className="mb-0 mt-2">
                                                {detalhe.observacao}
                                            </p>
                                        </div>
                                    )}

                                    {/* Histórico */}
                                    {detalhe.historico?.length > 0 && (
                                        <div className="mt-3">
                                            <span className="dx-filtros-label">
                                                Histórico
                                            </span>

                                            {detalhe.historico.map(
                                                (registro, index) => (
                                                    <div
                                                        key={`${registro.dataAlteracao}-${index}`}
                                                        className="mt-2"
                                                    >
                                                        <strong>
                                                            {nomeStatus(
                                                                registro.statusAnterior
                                                            )}
                                                            {" → "}
                                                            {nomeStatus(
                                                                registro.statusNovo
                                                            )}
                                                        </strong>

                                                        <p className="mb-0">
                                                            {registro.usuario}
                                                            {" · "}
                                                            {new Date(
                                                                registro.dataAlteracao
                                                            ).toLocaleString("pt-BR")}
                                                        </p>

                                                        {registro.observacao && (
                                                            <p className="mb-0">
                                                                {registro.observacao}
                                                            </p>
                                                        )}
                                                    </div>
                                                )
                                            )}
                                        </div>
                                    )}
                                    
                                    
                                    {/* Ações de alteração: somente Auditor */}
                                    {!isAdministrador && (
                                        <div className="row g-2 mt-3">
                                            {detalhe.status === "Aberta" && (
                                                <div className="col-12">
                                                    <button
                                                        type="button"
                                                        className="btn dx-btn-iniciar-analise w-100"
                                                        onClick={iniciarAnalise}
                                                        disabled={processandoAcao}
                                                    >
                                                        {processandoAcao
                                                            ? "Processando..."
                                                            : "Iniciar análise"}
                                                    </button>
                                                </div>
                                            )}

                                            {detalhe.status === "EmAnalise" && (
                                                <>
                                                    <div className="col-6">
                                                        <button
                                                            type="button"
                                                            className="btn dx-btn-resolver w-100"
                                                            onClick={() =>
                                                                abrirModalAcao("resolver")
                                                            }
                                                            disabled={processandoAcao}
                                                        >
                                                            Resolver
                                                        </button>
                                                    </div>

                                                    <div className="col-6">
                                                        <button
                                                            type="button"
                                                            className="btn dx-btn-justificar w-100"
                                                            onClick={() =>
                                                                abrirModalAcao("justificar")
                                                            }
                                                            disabled={processandoAcao}
                                                        >
                                                            Justificar
                                                        </button>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    )}

                                    {/* Copiar chave permanece disponível para todos */}
                                    <div className="row g-2 mt-3">
                                        <div className="col-12">
                                            <button
                                                type="button"
                                                className="btn dx-btn-copiar-chave w-100"
                                                onClick={copiarChave}
                                            >
                                                {copiado
                                                    ? "Chave copiada!"
                                                    : "Copiar chave"}
                                            </button>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="dx-vazio">
                                    <i className="bi bi-hand-index"></i>

                                    <p className="mb-0">
                                        Selecione uma divergência para ver os detalhes.
                                    </p>
                                </div>
                            )}
                        </aside>
                    </div>
                </div>

                {/* Modal de resolução ou justificativa: somente Auditor */}
                {!isAdministrador && modalAcao && (
                    <div
                        className="dx-modal-overlay"
                        onMouseDown={(e) => {
                            if (e.target === e.currentTarget) {
                                fecharModalAcao();
                            }
                        }}
                    >
                        <div
                            className="dx-modal"
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="dx-modal-titulo"
                        >
                            <h3 id="dx-modal-titulo">
                                {modalAcao === "resolver"
                                    ? "Resolver divergência"
                                    : "Justificar divergência"}
                            </h3>

                            <p>
                                {modalAcao === "resolver"
                                    ? "Descreva o que foi feito para resolver esta divergência."
                                    : "Informe o motivo pelo qual esta divergência está sendo justificada."}
                            </p>

                            <label
                                htmlFor="dx-observacao"
                                className="form-label"
                            >
                                Observação
                            </label>

                            <textarea
                                id="dx-observacao"
                                className="form-control"
                                rows={4}
                                value={observacao}
                                onChange={(e) =>
                                    setObservacao(e.target.value)
                                }
                                placeholder="Digite a observação..."
                                disabled={processandoAcao}
                                maxLength={1000}
                            />

                            <div className="text-end mt-1">
                                <small className="text-muted">
                                    {observacao.length}/1000
                                </small>
                            </div>

                            {erroAcao && (
                                <div
                                    className="text-danger mt-2"
                                    role="alert"
                                >
                                    {erroAcao}
                                </div>
                            )}

                            <div className="d-flex justify-content-end gap-2 mt-3">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    style={{
                                        backgroundColor: "#ffffff",
                                        color: "#0C3B2E",
                                        border: "1px solid #0C3B2E",
                                    }}
                                    onClick={fecharModalAcao}
                                    disabled={processandoAcao}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="button"
                                    className={`btn ${
                                        modalAcao === "resolver"
                                            ? "dx-btn-resolver"
                                            : "dx-btn-justificar"
                                    }`}
                                    style={{
                                        backgroundColor: "#0C3B2E",
                                        color: "#ffffff",
                                    }}
                                    onClick={executarAcao}
                                    disabled={
                                        processandoAcao ||
                                        !observacao.trim()
                                    }
                                >
                                    {processandoAcao
                                        ? "Enviando..."
                                        : "Confirmar"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </DefaultLayout>
    );
}
