
"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faBuilding,
    faShieldHalved,
    faArrowLeft,
    faFileInvoice,
    faAngleLeft,
    faAngleRight,
} from "@fortawesome/free-solid-svg-icons";

import DefaultLayout from "@/components/layout/DefaultLayout";
import IdentificacaoLoja from "@/components/layout/IdentificacaoLoja";
import { useUser } from "@/contexts/UserContext";
import { useDiagnostico } from "@/hooks/useDiagnostico";

import type { Diagnostico as DiagnosticoType } from "@/interfaces/IDiagnostico";

import "./Diagnostico.css";

function formatarData(data: string) {
    return new Date(data).toLocaleString("pt-BR");
}

function formatarRisco(risco: string) {
    const riscos: Record<string, string> = {
        Nenhum: "Nenhum risco",
        Baixo: "Risco baixo",
        Medio: "Risco médio",
        Alto: "Risco alto",
    };

    return riscos[risco] || risco;
}

function obterClasseRisco(risco: string) {
    const classes: Record<string, string> = {
        Nenhum: "risco-baixo",
        Baixo: "risco-baixo",
        Medio: "risco-medio",
        Alto: "risco-critico",
    };

    return classes[risco] || "risco-baixo";
}

function formatarSituacao(situacao: string) {
    const situacoes: Record<string, string> = {
        Disponivel: "Correção disponível",
        Aplicada: "Correção aplicada",
        Expirada: "Proposta expirada",
        SemCorrecaoAutomatica: "Sem correção automática",
        Encerrada: "Correção encerrada",
    };

    return situacoes[situacao] || situacao;
}

function formatarStatus(status: string) {
    const statusMap: Record<string, string> = {
        Aberta: "Aberta",
        EmAnalise: "Em análise",
        Justificada: "Justificada",
        Resolvida: "Resolvida",
        CorrecaoGerada: "Correção gerada",
    };

    return statusMap[status] || status;
}

function obterClasseStatus(status: string) {
    const classes: Record<string, string> = {
        Aberta: "status-aberta",
        EmAnalise: "status-em-analise",
        Resolvida: "status-resolvida",
        Justificada: "status-resolvida",
    };

    return classes[status] || "";
}

function formatarStatusComparacao(status: string) {
    const statusMap: Record<string, string> = {
        ComDivergencias: "Com divergências",
        SemDivergencias: "Sem divergências",
        EmProcessamento: "Em processamento",
        Processada: "Processada",
        Falha: "Falha no processamento",
    };

    return statusMap[status] || status;
}

function obterSeveridade(gravidade: string) {
    const severidades: Record<string, string> = {
        Critica: "critico",
        Alta: "alto",
        Media: "medio",
        Baixa: "baixo",
    };

    return severidades[gravidade] || "aviso";
}

function obterBadge(gravidade: string) {
    const badges: Record<string, string> = {
        Critica: "Crítico",
        Alta: "Alta",
        Media: "Médio",
        Baixa: "Baixo",
    };

    return badges[gravidade] || gravidade;
}

function DetalhesDiagnostico({
                                 diagnostico,
                             }: {
    diagnostico: DiagnosticoType;
}) {
    return (
        <div className="dg-painel">
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                <div>
                    <p className="dg-resumo mb-1">
                        {diagnostico.totalApontamentos} apontamentos
                        identificados na comparação da nota fiscal.
                    </p>

                    <small className="text-muted">
                        Nota nº {diagnostico.numeroNota} · Série{" "}
                        {diagnostico.serie}
                    </small>
                </div>

                <span
                    className={`dg-risco ${obterClasseRisco(diagnostico.riscoFiscal)}`}
                >
                    {formatarRisco(diagnostico.riscoFiscal)}
                </span>
            </div>

            <div className="mb-4">
                <p className="mb-1">
                    <strong style={{ color: "#0C3B2E" }}>Loja:</strong>{" "}
                    {diagnostico.lojaRazaoSocial}
                </p>

                <p className="mb-1">
                    <strong style={{ color: "#0C3B2E" }}>Emitente:</strong>{" "}
                    {diagnostico.nomeEmitente || "Não informado"}
                </p>

                <p className="mb-1">
                    <strong style={{ color: "#0C3B2E" }}>CNPJ:</strong>{" "}
                    {diagnostico.cnpjEmitente || "Não informado"}
                </p>

                <p className="mb-1">
                    <strong style={{ color: "#0C3B2E" }}>Chave de acesso:</strong>{" "}
                    {diagnostico.chaveAcesso}
                </p>

                <p className="mb-1">
                    <strong style={{ color: "#0C3B2E" }}>Comparação:</strong>{" "}
                    {formatarData(diagnostico.dataComparacao)}
                </p>

                <p className="mb-1">
                    <strong style={{ color: "#0C3B2E" }}>Status:</strong>{" "}
                    {formatarStatusComparacao(diagnostico.statusComparacao)}
                </p>

                {diagnostico.resumo && (
                    <p className="mb-1">
                        <strong style={{ color: "#0C3B2E" }}>Resumo:</strong>{" "}
                        {diagnostico.resumo}

                        {diagnostico.resumoGeradoPorIa && (
                            <small className="text-muted ms-1">
                                (Gerado por IA)
                            </small>
                        )}
                    </p>
                )}
            </div>

            <div className="d-flex flex-wrap gap-3 mb-4">
                <span>
                    <strong>{diagnostico.totalAbertos}</strong>{" "}
                    divergências abertas
                </span>

                <span>
                    <strong>{diagnostico.totalCorrigiveis}</strong>{" "}
                    corrigíveis
                </span>
            </div>

            <div className="d-flex flex-column gap-3">
                {diagnostico.itens.map((item) => {
                    const severidade = obterSeveridade(item.gravidade);

                    return (
                        <article
                            key={item.divergenciaId}
                            className={`dg-card dg-card-${severidade}`}
                        >
                            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                                <h2 className="dg-card-titulo mb-0">
                                    <span className="dg-ponto"></span>

                                    {item.titulo}

                                    <span
                                        className={`dg-badge dg-badge-${severidade}`}
                                    >
                                        {obterBadge(item.gravidade)}
                                    </span>
                                </h2>

                                <span className="dg-ref">
                                    {item.codigo}
                                </span>
                            </div>

                            <p className="mb-2">
                                <strong style={{ color: "#0C3B2E" }}>Campo:</strong>{" "}
                                {item.campo || "Não informado"}
                            </p>

                            <p className="mb-2">
                                <strong style={{ color: "#0C3B2E" }}>Item:</strong>{" "}
                                {item.numeroItem}
                            </p>

                            <p className="mb-2">
                                <strong style={{ color: "#0C3B2E" }}>EAN:</strong>{" "}
                                {item.ean || "Não informado"}
                            </p>

                            <p className="mb-2">
                                <strong style={{ color: "#0C3B2E" }}>Valor XML:</strong>{" "}
                                {item.valorXml ?? "Não informado"}
                            </p>

                            <p className="mb-2">
                                <strong style={{ color: "#0C3B2E" }}>Valor ERP:</strong>{" "}
                                {item.valorErp ?? "Não informado"}
                            </p>

                            <p className="mb-2">
                                <strong style={{ color: "#0C3B2E" }}>Status:</strong>{" "}
                                <span
                                    className={`dg-status ${obterClasseStatus(item.status)}`}
                                >
                                    {formatarStatus(item.status)}
                                </span>
                            </p>

                            {item.transcricao && (
                                <p className="mb-2">
                                    <strong style={{ color: "#0C3B2E" }}>Transcrição:</strong>{" "}
                                    {item.transcricao}

                                    {item.transcricaoGeradaPorIa && (
                                        <small className="text-muted ms-1">
                                            (Gerada por IA)
                                        </small>
                                    )}
                                </p>
                            )}

                            <div className="mt-3">
                                <p className="mb-2">
                                    <strong
                                        style={{
                                            color: "#0C3B2E",
                                            fontSize: "16px",
                                        }}
                                    >
                                        Correção:
                                    </strong>{" "}
                                    {formatarSituacao(item.correcao.situacao)}
                                </p>

                                {item.correcao.motivoSemCorrecao && (
                                    <p className="mb-2">
                                        <strong
                                            style={{
                                                color: "#0C3B2E",
                                                fontSize: "16px",
                                            }}
                                        >
                                            Motivo:
                                        </strong>{" "}
                                        {item.correcao.motivoSemCorrecao}
                                    </p>
                                )}

                                {item.correcao.expiraEm && (
                                    <p className="dg-desc">
                                        <strong>Expira em:</strong>{" "}
                                        {formatarData(item.correcao.expiraEm)}
                                    </p>
                                )}

                                {item.correcao.alteracoes.length > 0 && (
                                    <div>
                                        <strong>
                                            Alterações propostas:
                                        </strong>

                                        {item.correcao.alteracoes.map(
                                            (alteracao, index) => (
                                                <div
                                                    key={`${alteracao.campo}-${index}`}
                                                    className="dg-desc mt-2"
                                                >
                                                    <p className="mb-1">
                                                        <strong>
                                                            {alteracao.campo}
                                                        </strong>
                                                    </p>

                                                    <p className="mb-1">
                                                        Antes: {alteracao.antes}
                                                    </p>

                                                    <p className="mb-1">
                                                        Depois: {alteracao.depois}
                                                    </p>

                                                    {alteracao.derivada && (
                                                        <small className="text-muted">
                                                            Alteração derivada
                                                        </small>
                                                    )}
                                                </div>
                                            )
                                        )}
                                    </div>
                                )}
                            </div>
                        </article>
                    );
                })}

                {diagnostico.itens.length === 0 && (
                    <p className="dg-resumo mb-0">
                        Nenhuma divergência encontrada nesta comparação.
                    </p>
                )}
            </div>

            <div className="dg-rodape d-flex align-items-center justify-content-center gap-2">
                <FontAwesomeIcon icon={faShieldHalved} />

                <span>
                    Diagnóstico da comparação nº{" "}
                    {diagnostico.comparacaoId}
                </span>
            </div>
        </div>
    );
}

export default function Diagnostico() {
    const { user } = useUser();

    const perfil = (user?.role ?? "").trim().toLowerCase();
    const isAdministrador = perfil === "administrador";
    const isGerente = perfil === "gerente";

    const searchParams = useSearchParams();

    const parametroComparacao = searchParams.get("comparacaoId");
    const comparacaoId = Number(parametroComparacao);

    const temComparacaoId =
        parametroComparacao !== null &&
        Number.isInteger(comparacaoId) &&
        comparacaoId > 0;

    const {
        diagnostico,
        diagnosticos,
        totalDiagnosticos,
        paginaDiagnosticos,
        totalPaginasDiagnosticos,
        irParaPaginaDiagnosticos,
        carregando,
        erro,
        buscarDiagnostico,
        carregarDiagnosticosDaLoja,
        limparDiagnostico,
    } = useDiagnostico();

    // Guarda só o ID e deriva o diagnóstico da lista atual, assim a seleção
    // some sozinha quando a lista é recarregada e reflete correções confirmadas.
    const [selecionadoId, setSelecionadoId] = useState<number | null>(null);

    // Trocar entre "lista" e "comparação específica" limpa a seleção.
    // (Ajuste durante o render, sem setState dentro de effect.)
    const modoAtual = temComparacaoId ? comparacaoId : 0;
    const [modoAnterior, setModoAnterior] = useState(modoAtual);

    if (modoAnterior !== modoAtual) {
        setModoAnterior(modoAtual);
        setSelecionadoId(null);
    }

    const diagnosticoSelecionado =
        diagnosticos.find((item) => item.comparacaoId === selecionadoId) ??
        null;

    useEffect(() => {
        if (temComparacaoId) {
            buscarDiagnostico(comparacaoId).catch(() => {
                // O erro já é tratado pelo hook.
            });

            return;
        }

        limparDiagnostico();

        carregarDiagnosticosDaLoja().catch(() => {
            // O erro já é tratado pelo hook.
        });
    }, [
        temComparacaoId,
        comparacaoId,
        buscarDiagnostico,
        carregarDiagnosticosDaLoja,
        limparDiagnostico,
    ]);

    const diagnosticoAtual = temComparacaoId
        ? diagnostico
        : diagnosticoSelecionado;

    function voltarParaLista() {
        setSelecionadoId(null);
    }

    return (
        <DefaultLayout>
            <div className="dg container-fluid px-4">
                <div className="mb-4">
                    <h1 className="dg-titulo mb-2">
                        Diagnósticos da IA
                    </h1>

                    <div className="dg-subtitulo d-flex align-items-center gap-2">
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
                                somente à visualização dos diagnósticos e das
                                informações das análises desta loja.
                            </div>
                        </div>
                    </div>
                )}
                {!isAdministrador && isGerente && (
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
                                somente à visualização dos diagnósticos e das
                                informações das análises desta loja.
                            </div>
                        </div>
                    </div>
                )}

                {carregando ? (
                    <div className="dg-painel">
                        <p className="dg-resumo mb-0">
                            Carregando diagnósticos...
                        </p>
                    </div>
                ) : erro && !diagnosticoAtual && diagnosticos.length === 0 ? (
                    <div className="dg-painel">
                        <p className="dg-resumo mb-0">
                            {erro}
                        </p>
                    </div>
                ) : diagnosticoAtual ? (
                    <>
                        {!temComparacaoId && (
                            <button
                                type="button"
                                className="btn btn-outline-secondary mb-3"
                                onClick={voltarParaLista}
                                style={{
                                    backgroundColor: "#0C3B2E",
                                    border: "none",
                                    color: "#ffffff",
                                }}
                            >
                                <FontAwesomeIcon
                                    icon={faArrowLeft}
                                    className="me-2"
                                />
                                Voltar para diagnósticos
                            </button>
                        )}

                        <DetalhesDiagnostico
                            diagnostico={diagnosticoAtual}
                        />
                    </>
                ) : (
                    <div className="dg-painel">
                        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
                            <div>
                                <h2
                                    className="dg-card-titulo mb-1"
                                    style={{ color: "#0C3B2E" }}
                                >
                                    Comparações diagnosticadas
                                </h2>

                                <p className="dg-resumo mb-0">
                                    {totalDiagnosticos} diagnóstico(s)
                                    pendente(s) encontrado(s).
                                </p>
                            </div>
                        </div>

                        {erro && (
                            <p className="text-warning mb-3">
                                {erro}
                            </p>
                        )}

                        {diagnosticos.length > 0 ? (
                            <div className="d-flex flex-column gap-3">
                                {diagnosticos.map((item) => (
                                    <article
                                        key={item.comparacaoId}
                                        className="dg-card"
                                    >
                                        <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
                                            <div>
                                                <h2 className="dg-card-titulo mb-2">
                                                    <FontAwesomeIcon
                                                        icon={faFileInvoice}
                                                        className="me-2"
                                                    />

                                                    Nota nº {item.numeroNota}
                                                    {" · "}
                                                    Série {item.serie}
                                                </h2>

                                                <p className="dg-desc mb-1">
                                                    <strong style={{ color: "#0C3B2E" }}>Loja:</strong>{" "}
                                                    {item.lojaRazaoSocial}
                                                </p>

                                                <p className="dg-desc mb-1">
                                                    <strong style={{ color: "#0C3B2E" }}>Emitente:</strong>{" "}
                                                    {item.nomeEmitente || "Não informado"}
                                                </p>

                                                <p className="dg-desc mb-1">
                                                    <strong style={{ color: "#0C3B2E" }}>Apontamentos:</strong>{" "}
                                                    {item.totalApontamentos}
                                                </p>

                                                <p className="dg-desc mb-1">
                                                    <strong style={{ color: "#0C3B2E" }}>Abertos:</strong>{" "}
                                                    {item.totalAbertos}
                                                </p>

                                                <p className="dg-desc mb-1">
                                                    <strong style={{ color: "#0C3B2E" }}>Data:</strong>{" "}
                                                    {formatarData(item.dataComparacao)}
                                                </p>
                                            </div>

                                            <span
                                                className={`dg-risco ${obterClasseRisco(item.riscoFiscal)}`}
                                            >
                                                {formatarRisco(item.riscoFiscal)}
                                            </span>
                                        </div>

                                        <button
                                            type="button"
                                            className="btn btn-outline-primary mt-3"
                                            onClick={() =>
                                                setSelecionadoId(item.comparacaoId)
                                            }
                                            style={{
                                                backgroundColor: "#0C3B2E",
                                                border: "none",
                                                color: "#ffffff",
                                            }}
                                        >
                                            Visualizar diagnóstico
                                        </button>
                                    </article>
                                ))}

                                {totalPaginasDiagnosticos > 1 && (
                                    <nav
                                        className="dg-paginacao"
                                        aria-label="Paginação dos diagnósticos"
                                    >
                                        <button
                                            type="button"
                                            className="dg-pag-btn"
                                            disabled={paginaDiagnosticos <= 1}
                                            onClick={() =>
                                                irParaPaginaDiagnosticos(
                                                    paginaDiagnosticos - 1
                                                ).catch(() => {})
                                            }
                                            aria-label="Página anterior"
                                        >
                                            <FontAwesomeIcon icon={faAngleLeft} />
                                        </button>

                                        <span className="dg-pag-texto">
                                            Página {paginaDiagnosticos} de{" "}
                                            {totalPaginasDiagnosticos}
                                        </span>

                                        <button
                                            type="button"
                                            className="dg-pag-btn"
                                            disabled={
                                                paginaDiagnosticos >=
                                                totalPaginasDiagnosticos
                                            }
                                            onClick={() =>
                                                irParaPaginaDiagnosticos(
                                                    paginaDiagnosticos + 1
                                                ).catch(() => {})
                                            }
                                            aria-label="Próxima página"
                                        >
                                            <FontAwesomeIcon icon={faAngleRight} />
                                        </button>
                                    </nav>
                                )}
                            </div>
                        ) : (
                            <p className="dg-resumo mb-0">
                                Nenhum diagnóstico pendente para esta loja.
                            </p>
                        )}
                    </div>
                )}
            </div>
        </DefaultLayout>
    );
}
