
"use client";

import { useState } from "react";

import DefaultLayout from "@/components/layout/DefaultLayout";
import IdentificacaoLoja from "@/components/layout/IdentificacaoLoja";
import RelatorioPeriodo from "@/components/modals/relatorio";

import { useUser } from "@/contexts/UserContext";
import { useDashboard } from "@/hooks/useDashboard";

import type { PeriodoDashboard } from "@/interfaces/IDashboard";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBuilding } from "@fortawesome/free-solid-svg-icons";

import {
    ComposedChart,
    Area,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
} from "recharts";

import "./PainelExecutivo.css";

const periodos: { label: string; valor: PeriodoDashboard }[] = [
    { label: "Últimos 30 dias", valor: "Ultimos30Dias" },
    { label: "Trimestre", valor: "Trimestre" },
    { label: "Semestre", valor: "Semestre" },
];

const formatarNumero = (valor: number) =>
    valor.toLocaleString("pt-BR", {
        maximumFractionDigits: 1,
    });

const formatarMes = (mes: string) => {
    const [ano, numeroMes] = mes.split("-");

    if (!ano || !numeroMes) return mes;

    const data = new Date(Number(ano), Number(numeroMes) - 1, 1);

    return data.toLocaleDateString("pt-BR", {
        month: "short",
        year: "2-digit",
    });
};

export default function PainelExecutivo() {
    const { lojaSelecionada, user } = useUser();

    const perfil = (user?.role ?? "").trim().toLowerCase();
    const isAdministrador = perfil === "administrador";
    const isGerente = perfil === "gerente";
    // Fechamento, estoque, ranking e resumo do período são exclusivos do Auditor no back.
    const isAuditor = perfil === "auditor";
    const [relatorioAberto, setRelatorioAberto] = useState(false);

    const [periodoSelecionado, setPeriodoSelecionado] =
        useState<PeriodoDashboard>("Ultimos30Dias");

    const {
        resumo,
        evolucao,
        carregando,
        erro,
    } = useDashboard(
        periodoSelecionado,
        lojaSelecionada?.lojaId
    );

    const periodoLabel =
        periodos.find(
            (periodo) => periodo.valor === periodoSelecionado
        )?.label ?? "";

    const dadosGrafico = (evolucao?.meses ?? []).map((item) => ({
        ...item,
        mesFormatado: formatarMes(item.mes),
    }));

    const hoje = new Date();

    const dataAtual = hoje.toLocaleDateString("pt-BR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    const dataAtualFormatada =
        dataAtual.charAt(0).toUpperCase() + dataAtual.slice(1);

    const possuiMeta = (resumo?.metaNotas ?? 0) > 0;

    const possuiDadosGrafico = dadosGrafico.some(
        (item) =>
            item.notasAnalisadas > 0 ||
            item.notasValidadas > 0 ||
            (item.meta ?? 0) > 0
    );

    const cards = [
        {
            titulo: "Notas analisadas",
            valor: formatarNumero(resumo?.notasAnalisadas ?? 0),
            descricao: periodoLabel,
            icone: "bi-journal-text",
            iconeClasse: "icone-dourado",
            badgeClasse: "badge-amarelo",
            valorClasse: "",
            badgeIcone: "bi-calendar3",
        },
        {
            titulo: "Notas validadas",
            valor: formatarNumero(resumo?.notasValidadas ?? 0),
            descricao: `${formatarNumero(resumo?.percentualValidadas ?? 0)}% de validação`,
            icone: "bi-patch-check",
            iconeClasse: "icone-verde",
            badgeClasse: "badge-verde",
            valorClasse: "",
            badgeIcone: "bi-graph-up",
        },
        {
            titulo: "Divergências",
            valor: formatarNumero(resumo?.totalDivergencias ?? 0),
            descricao: `${formatarNumero(resumo?.divergenciasAbertas ?? 0)} em aberto`,
            icone: "bi-exclamation-triangle",
            iconeClasse: "icone-vermelho",
            badgeClasse: "badge-vermelho",
            valorClasse: "valor-vermelho",
            badgeIcone: "bi-exclamation-circle",
        },
        {
            titulo: "Meta de notas",
            valor: possuiMeta
                ? formatarNumero(resumo?.metaNotas ?? 0)
                : "Não definida",
            descricao: possuiMeta
                ? `${formatarNumero(resumo?.percentualMeta ?? 0)}% da meta`
                : "Nenhuma meta cadastrada",
            icone: "bi-bullseye",
            iconeClasse: "icone-verde-escuro",
            badgeClasse: "badge-verde",
            valorClasse: "",
            badgeIcone: "bi-flag",
        },
    ];

    return (
        <DefaultLayout>
            <div className="painel-executivo container-fluid py-4 px-4">

                {/* Cabeçalho */}
                <div className="d-flex flex-wrap justify-content-between align-items-start mb-4 gap-3">

                    <div>
                        <h1 className="painel-titulo mb-2">
                            Painel Executivo
                        </h1>

                        <div className="painel-info d-flex align-items-center gap-2 mb-1">
                            <span>{dataAtualFormatada} •</span>
                        </div>

                        <div className="painel-info d-flex align-items-center gap-2">
                            <FontAwesomeIcon icon={faBuilding} />
                            <IdentificacaoLoja />
                        </div>
                    </div>

                    <div className="painel-filtros d-flex align-items-center gap-2">
                        {isAuditor && (
                            <div className="filtro-periodo d-flex align-items-center">
                                <button
                                    type="button"
                                    onClick={() => setRelatorioAberto(true)}
                                    className="btn btn-sm filtro-btn"
                                >
                                    <i className="bi bi-file-earmark-text me-1"></i>
                                    Relatório do período
                                </button>
                            </div>
                        )}

                        <div className="filtro-periodo d-flex align-items-center">
                            {periodos.map((periodo, index) => (
                                <button
                                    key={periodo.valor}
                                    type="button"
                                    onClick={() =>
                                        setPeriodoSelecionado(periodo.valor)
                                    }
                                    className={`btn btn-sm filtro-btn ${periodoSelecionado === periodo.valor
                                        ? "ativo"
                                        : ""
                                    }`}
                                >
                                    {index === 0 && (
                                        <i className="bi bi-calendar3 me-1"></i>
                                    )}

                                    {periodo.label}
                                </button>
                            ))}
                        </div>
                    </div>

                </div>

                {/* Aviso de perfil */}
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
                        ></i>

                        <div>
                            <strong style={{ color: "#0C3B2E" }}>
                                Acesso de visualização
                            </strong>

                            <div style={{ color: "#4A4A4A" }}>
                                Seu perfil de Administrador possui acesso somente à visualização
                                das informações deste painel.
                            </div>
                        </div>
                    </div>
                )}
                
                { !isAdministrador && isGerente && (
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
                        ></i>

                        <div>
                            <strong style={{ color: "#0C3B2E" }}>
                                Acesso de visualização
                            </strong>

                            <div style={{ color: "#4A4A4A" }}>
                                Seu perfil de Gerente possui acesso somente à visualização
                                das informações deste painel, entre em contato com o Auditor para saber mais sobre.
                            </div>
                        </div>
                    </div>  
                )}

                {/* Indicadores */}
                <div className="row g-3 mb-5">

                    {cards.map((card) => (
                        <div
                            className="col-12 col-md-6 col-xl-3"
                            key={card.titulo}
                        >
                            <div
                                className="card-indicador h-100"
                                style={{
                                    opacity: carregando ? 0.65 : 1,
                                    transition: "opacity 0.2s ease",
                                }}
                            >
                                <div className="d-flex justify-content-between align-items-start">
                                    <span className="card-titulo">
                                        {card.titulo}
                                    </span>

                                    <i
                                        className={`bi ${card.icone} ${card.iconeClasse}`}
                                    ></i>
                                </div>

                                <div className={`card-valor ${card.valorClasse}`}>
                                    {carregando && !resumo
                                        ? "..."
                                        : card.valor}
                                </div>

                                <span className={`card-badge ${card.badgeClasse}`}>
                                    <i className={`bi ${card.badgeIcone} me-1`}></i>
                                    {card.descricao}
                                </span>
                            </div>
                        </div>
                    ))}

                </div>

                {/* Gráfico */}
                <div className="card-grafico">

                    <div className="d-flex flex-wrap justify-content-between align-items-start mb-4 gap-3">

                        <div>
                            <span className="grafico-subtitulo">
                                DESEMPENHO OPERACIONAL
                            </span>

                            <h2 className="grafico-titulo mb-1">
                                Evolução das notas fiscais
                            </h2>

                            <span className="text-muted small">
                                Acompanhamento de notas analisadas, validadas e metas
                            </span>
                        </div>

                        <div className="grafico-legenda d-flex align-items-center gap-3 flex-wrap">

                            <span className="d-flex align-items-center gap-1">
                                <span className="legenda-ponto"></span>
                                Analisadas
                            </span>

                            <span className="d-flex align-items-center gap-1">
                                <span
                                    style={{
                                        display: "inline-block",
                                        width: "18px",
                                        height: "3px",
                                        backgroundColor: "#6b9b80",
                                        borderRadius: "2px",
                                    }}
                                ></span>
                                Validadas
                            </span>

                            <span className="d-flex align-items-center gap-1">
                                <span className="legenda-barra"></span>
                                <span className="legenda-meta">
                                    Meta mensal
                                </span>
                            </span>

                        </div>

                    </div>

                    <div
                        className="grafico-container"
                        style={{
                            opacity: carregando ? 0.6 : 1,
                            transition: "opacity 0.2s ease",
                        }}
                    >

                        {carregando && !evolucao ? (
                            <div className="d-flex flex-column justify-content-center align-items-center h-100 gap-2">
                                <div
                                    className="spinner-border spinner-border-sm text-success"
                                    role="status"
                                ></div>

                                <span className="text-muted small">
                                    Carregando informações...
                                </span>
                            </div>
                        ) : erro && !evolucao ? (
                            <div className="d-flex flex-column justify-content-center align-items-center h-100 gap-2 text-center">
                                <i className="bi bi-bar-chart-line text-muted fs-2"></i>
                                <span className="text-muted">
                                    Não foi possível apresentar os dados do gráfico.
                                </span>
                            </div>
                        ) : !possuiDadosGrafico ? (
                            <div className="d-flex flex-column justify-content-center align-items-center h-100 gap-2 text-center">
                                <i className="bi bi-bar-chart-line text-muted fs-2"></i>
                                <strong className="text-muted">
                                    Nenhum dado disponível
                                </strong>
                                <span className="text-muted small">
                                    Não existem registros para o período selecionado.
                                </span>
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">

                                <ComposedChart
                                    data={dadosGrafico}
                                    margin={{
                                        top: 20,
                                        right: 25,
                                        left: 0,
                                        bottom: 10,
                                    }}
                                >

                                    <defs>
                                        <linearGradient
                                            id="gradienteArea"
                                            x1="0"
                                            y1="0"
                                            x2="0"
                                            y2="1"
                                        >
                                            <stop
                                                offset="0%"
                                                stopColor="#0f3d2e"
                                                stopOpacity={0.22}
                                            />

                                            <stop
                                                offset="100%"
                                                stopColor="#0f3d2e"
                                                stopOpacity={0.02}
                                            />
                                        </linearGradient>

                                        <linearGradient
                                            id="gradienteBarra"
                                            x1="0"
                                            y1="0"
                                            x2="0"
                                            y2="1"
                                        >
                                            <stop offset="0%" stopColor="#b8934f" />
                                            <stop offset="100%" stopColor="#e3d3ae" />
                                        </linearGradient>
                                    </defs>

                                    <CartesianGrid
                                        strokeDasharray="3 4"
                                        vertical={false}
                                        stroke="#e5e2d8"
                                    />

                                    <XAxis
                                        dataKey="mesFormatado"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{
                                            fill: "#6b6b6b",
                                            fontSize: 11,
                                        }}
                                        dy={10}
                                    />

                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        allowDecimals={false}
                                        domain={[0, "auto"]}
                                        tick={{
                                            fill: "#6b6b6b",
                                            fontSize: 10,
                                        }}
                                    />

                                    <Tooltip
                                        contentStyle={{
                                            borderRadius: "10px",
                                            border: "1px solid #e5e2d8",
                                            boxShadow: "0 4px 14px rgba(0,0,0,0.08)",
                                        }}
                                        formatter={(valor, nome) => [
                                            Number(valor ?? 0).toLocaleString("pt-BR"),
                                            nome === "notasAnalisadas"
                                                ? "Notas analisadas"
                                                : nome === "notasValidadas"
                                                    ? "Notas validadas"
                                                    : nome === "meta"
                                                        ? "Meta mensal"
                                                        : String(nome),
                                        ]}
                                        labelFormatter={(label) => String(label)}
                                    />

                                    <Bar
                                        dataKey="meta"
                                        name="Meta mensal"
                                        barSize={9}
                                        fill="url(#gradienteBarra)"
                                        radius={[4, 4, 0, 0]}
                                    />

                                    <Area
                                        type="monotone"
                                        dataKey="notasAnalisadas"
                                        name="Notas analisadas"
                                        stroke="#0f3d2e"
                                        strokeWidth={2.5}
                                        fill="url(#gradienteArea)"
                                        dot={{
                                            r: 3,
                                            fill: "#0f3d2e",
                                            stroke: "#ffffff",
                                            strokeWidth: 1.5,
                                        }}
                                        activeDot={{ r: 5 }}
                                    />

                                    <Area
                                        type="monotone"
                                        dataKey="notasValidadas"
                                        name="Notas validadas"
                                        stroke="#6b9b80"
                                        strokeWidth={2}
                                        fill="none"
                                        dot={{
                                            r: 3,
                                            fill: "#6b9b80",
                                            stroke: "#ffffff",
                                            strokeWidth: 1.5,
                                        }}
                                        activeDot={{ r: 5 }}
                                    />

                                </ComposedChart>

                            </ResponsiveContainer>
                        )}

                    </div>

                </div>

            </div>

            {relatorioAberto && (
                <RelatorioPeriodo onFechar={() => setRelatorioAberto(false)} />
            )}
        </DefaultLayout>
    );
}
