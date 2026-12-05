"use client";

import { useState } from "react";
import DefaultLayout from "@/components/layout/DefaultLayout";
import { useUser } from "@/contexts/UserContext";
import { useDashboard } from "@/hooks/useDashboard";

import {
    ComposedChart,
    Area,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip
} from "recharts";

import "./PainelExecutivo.css";
import IdentificacaoLoja from "@/components/layout/IdentificacaoLoja";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBuilding } from "@fortawesome/free-solid-svg-icons";
import {PeriodoDashboard} from "@/interfaces/IDashboard";

const periodos: { label: string; valor: PeriodoDashboard }[] = [
    { label: "Últimos 30 dias", valor: "Ultimos30Dias" },
    { label: "Trimestre", valor: "Trimestre" },
    { label: "Semestre", valor: "Semestre" },
];

const formatarNumero = (valor: number) =>
    valor.toLocaleString("pt-BR", { maximumFractionDigits: 1 });

export default function PainelExecutivo() {
    const { lojaSelecionada } = useUser();

    const [periodoSelecionado, setPeriodoSelecionado] =
        useState<PeriodoDashboard>("Ultimos30Dias");

    const { resumo, evolucao, carregando, erro } = useDashboard(
        periodoSelecionado,
        lojaSelecionada?.lojaId
    );

    const periodoLabel =
        periodos.find((periodo) => periodo.valor === periodoSelecionado)?.label ?? "";

    const dadosGrafico = evolucao?.meses ?? [];

    const hoje = new Date();

    const dataAtual = hoje.toLocaleDateString("pt-BR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    const dataAtualFormatada =
        dataAtual.charAt(0).toUpperCase() + dataAtual.slice(1);

    const cards = [
        {
            titulo: "Notas Mensais",
            valor: formatarNumero(resumo?.notasAnalisadas ?? 0),
            icone: "bi-journal-text",
            iconeClasse: "icone-dourado",
            badge: periodoLabel,
            badgeIcone: "bi-calendar3",
            badgeClasse: "badge-amarelo",
            valorClasse: "",
        },
        {
            titulo: "Notas Validadas",
            valor: formatarNumero(resumo?.notasValidadas ?? 0),
            icone: "bi-patch-check",
            iconeClasse: "icone-verde",
            badge: `Taxa de validação: ${formatarNumero(resumo?.percentualValidadas ?? 0)}%`,
            badgeIcone: null,
            badgeClasse: "badge-verde",
            valorClasse: "",
        },
        {
            titulo: "Divergências",
            valor: `${formatarNumero(resumo?.totalDivergencias ?? 0)} erros`,
            icone: "bi-exclamation-triangle",
            iconeClasse: "icone-vermelho",
            badge: `${formatarNumero(resumo?.divergenciasAbertas ?? 0)} em aberto`,
            badgeIcone: null,
            badgeClasse: "badge-vermelho",
            valorClasse: "valor-vermelho",
        },
        {
            titulo: "Meta de Notas",
            valor: formatarNumero(resumo?.metaNotas ?? 0),
            icone: "bi-bullseye",
            iconeClasse: "icone-verde-escuro",
            badge: `${formatarNumero(resumo?.percentualMeta ?? 0)}% da meta`,
            badgeIcone: null,
            badgeClasse: "badge-verde",
            valorClasse: "",
        },
    ];

    return (
        <DefaultLayout>
            <div className="painel-executivo container-fluid py-4 px-4">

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

                    <div className="d-flex align-items-center gap-2 painel-filtros">

                        <div className="filtro-periodo d-flex align-items-center">
                            {periodos.map((periodo, index) => (
                                <button
                                    key={periodo.valor}
                                    type="button"
                                    onClick={() => setPeriodoSelecionado(periodo.valor)}
                                    className={`btn btn-sm filtro-btn ${
                                        periodoSelecionado === periodo.valor ? "ativo" : ""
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

                    <div className="d-flex align-items-end ms-auto pt-5">
                        <button
                            type="button"
                            className="btn btn-exportar"
                        >
                            Exportar para planilha
                        </button>
                    </div>

                </div>

                {erro && (
                    <div className="alert alert-danger" role="alert">
                        {erro}
                    </div>
                )}

                <div className="row g-3 mb-5">

                    {cards.map((card) => (
                        <div
                            className="col-12 col-md-6 col-xl-3"
                            key={card.titulo}
                        >
                            <div className="card-indicador h-100">

                                <div className="d-flex justify-content-between align-items-start">
                                    <span className="card-titulo">
                                        {card.titulo}
                                    </span>

                                    <i className={`bi ${card.icone} ${card.iconeClasse}`}></i>
                                </div>

                                <div className={`card-valor ${card.valorClasse}`}>
                                    {card.valor}
                                </div>

                                <span className={`card-badge ${card.badgeClasse}`}>
                                    {card.badgeIcone && (
                                        <i className={`bi ${card.badgeIcone} me-1`}></i>
                                    )}

                                    {card.badge}
                                </span>

                            </div>
                        </div>
                    ))}

                </div>

                <div className="card-grafico">

                    <div className="d-flex flex-wrap justify-content-between align-items-start mb-4 gap-3">

                        <div>
                            <span className="grafico-subtitulo">
                                DESEMPENHO FINANCEIRO
                            </span>

                            <h2 className="grafico-titulo mb-0">
                                Evolução do lançamento de notas
                            </h2>
                        </div>

                        <div className="grafico-legenda d-flex align-items-center gap-3">

                            <span className="d-flex align-items-center gap-1">
                                <span className="legenda-ponto"></span>
                                Lançadas
                            </span>

                            <span className="d-flex align-items-center gap-1">
                                <span className="legenda-linha"></span>
                                Projeção
                            </span>

                            <span className="d-flex align-items-center gap-1">
                                <span className="legenda-barra"></span>

                                <span className="legenda-meta">
                                    Meta
                                    <br />
                                    Mensal
                                </span>
                            </span>

                        </div>

                    </div>

                    <div className="grafico-container" style={{ opacity: carregando ? 0.5 : 1 }}>

                        <ResponsiveContainer width="100%" height="100%">

                            <ComposedChart
                                data={dadosGrafico}
                                margin={{ top: 20, right: 30, left: 0, bottom: 10 }}
                            >

                                <defs>
                                    <linearGradient
                                        id="gradienteArea"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop offset="0%" stopColor="#0f3d2e" stopOpacity={0.25} />
                                        <stop offset="100%" stopColor="#0f3d2e" stopOpacity={0.02} />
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
                                    strokeDasharray="2 4"
                                    vertical={false}
                                    stroke="#d9d6c8"
                                />

                                <Tooltip
                                    formatter={(valor, nome) => [
                                        Number(valor).toLocaleString("pt-BR"),
                                        nome === "notasAnalisadas"
                                            ? "Notas lançadas"
                                            : nome === "meta"
                                                ? "Meta"
                                                : String(nome),
                                    ]}
                                />

                                <XAxis
                                    dataKey="mes"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: "#2b2b2b", fontSize: 11 }}
                                    dy={10}
                                />

                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    domain={[0, "auto"]}
                                    tick={{ fill: "#6b6b6b", fontSize: 10 }}
                                />

                                <Bar
                                    dataKey="meta"
                                    barSize={7}
                                    fill="url(#gradienteBarra)"
                                    radius={[2, 2, 0, 0]}
                                />

                                <Area
                                    type="linear"
                                    dataKey="notasAnalisadas"
                                    stroke="#0f3d2e"
                                    strokeWidth={2}
                                    fill="url(#gradienteArea)"
                                    dot={{ r: 3, fill: "#0f3d2e", stroke: "#0f3d2e" }}
                                    activeDot={{ r: 5 }}
                                />

                            </ComposedChart>

                        </ResponsiveContainer>

                    </div>

                </div>

            </div>
        </DefaultLayout>
    );
}