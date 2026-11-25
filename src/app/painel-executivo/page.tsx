
"use client";

import { useMemo, useState } from "react";
import DefaultLayout from "@/components/layout/DefaultLayout";

import { ComposedChart, Area, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip} from "recharts";

import "./PainelExecutivo.css";

const periodos = ["Últimos 30 dias", "Trimestre", "Semestre"] as const;

type Periodo = typeof periodos[number];

interface DadoGrafico {
    data: string;
    mes: string;
    lancadas: number;
    validadas: number;
    divergencias: number;
    impacto: number;
    meta: number;
}

const formatarMoeda = (valor: number) =>
    valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
    });

const gerarDadosDiarios = (): DadoGrafico[] => {
    const hoje = new Date();
    const dados: DadoGrafico[] = [];

    // Gera dados fictícios dos últimos 6 meses.
    for (let deslocamento = 5; deslocamento >= 0; deslocamento--) {
        const dataBase = new Date(
            hoje.getFullYear(),
            hoje.getMonth() - deslocamento,
            1
        );

        const ano = dataBase.getFullYear();
        const mes = dataBase.getMonth();
        const ultimoDia = new Date(ano, mes + 1, 0).getDate();

        for (let dia = 1; dia <= ultimoDia; dia++) {
            const variacao = (dia * 17 + (mes + 1) * 13) % 25;

            const lancadas = 35 + variacao;
            const validadas = Math.round(lancadas * 0.95);
            const divergencias = Math.max(
                1,
                Math.round(lancadas * 0.035)
            );

            dados.push({
                data: `${String(dia).padStart(2, "0")}/${String(mes + 1).padStart(2, "0")}`,
                mes: dataBase.toLocaleDateString("pt-BR", {
                    month: "long",
                }),
                lancadas,
                validadas,
                divergencias,
                impacto: divergencias * (1200 + variacao * 35),
                meta: 45,
            });
        }
    }

    return dados;
};

export default function PainelExecutivo() {
    const [periodoSelecionado, setPeriodoSelecionado] =
        useState<Periodo>("Últimos 30 dias");

    const dadosDiarios = useMemo(() => gerarDadosDiarios(), []);

    const dadosFiltrados = useMemo(() => {
        const hoje = new Date();

        if (periodoSelecionado === "Últimos 30 dias") {
            const diasNoMes = new Date(
                hoje.getFullYear(),
                hoje.getMonth() + 1,
                0
            ).getDate();

            return dadosDiarios.filter((dado) => {
                const dia = Number(dado.data.split("/")[0]);
                const mes = Number(dado.data.split("/")[1]);

                return (
                    dia >= 1 &&
                    dia <= diasNoMes &&
                    mes === hoje.getMonth() + 1
                );
            });
        }

        const quantidadeMeses =
            periodoSelecionado === "Trimestre" ? 2 : 6;

        const dadosPeriodo = dadosDiarios.slice(
            -quantidadeMeses * 31
        );

        const agrupados = new Map<string, DadoGrafico>();

        dadosPeriodo.forEach((dado) => {
            const chave = dado.mes;

            const existente = agrupados.get(chave);

            if (existente) {
                existente.lancadas += dado.lancadas;
                existente.validadas += dado.validadas;
                existente.divergencias += dado.divergencias;
                existente.impacto += dado.impacto;
                existente.meta += dado.meta;
            } else {
                agrupados.set(chave, {
                    ...dado,
                    data: dado.mes,
                });
            }
        });

        return Array.from(agrupados.values());
    }, [dadosDiarios, periodoSelecionado]);

    const totais = dadosFiltrados.reduce(
        (acumulado, dado) => ({
            lancadas: acumulado.lancadas + dado.lancadas,
            validadas: acumulado.validadas + dado.validadas,
            divergencias: acumulado.divergencias + dado.divergencias,
            impacto: acumulado.impacto + dado.impacto,
        }),
        {
            lancadas: 0,
            validadas: 0,
            divergencias: 0,
            impacto: 0,
        }
    );

    const percentualValidacao = totais.lancadas > 0
        ? Math.round((totais.validadas / totais.lancadas) * 100)
        : 0;

    const hoje = new Date();

    const dataAtual = hoje.toLocaleDateString("pt-BR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    const cards = [
        {
            titulo: "Notas Mensais",
            valor: totais.lancadas.toLocaleString("pt-BR"),
            icone: "bi-journal-text",
            iconeClasse: "icone-dourado",
            badge: periodoSelecionado,
            badgeIcone: "bi-calendar3",
            badgeClasse: "badge-amarelo",
            valorClasse: "",
        },
        {
            titulo: "Notas Validadas",
            valor: totais.validadas.toLocaleString("pt-BR"),
            icone: "bi-patch-check",
            iconeClasse: "icone-verde",
            badge: `Taxa de validação: ${percentualValidacao}%`,
            badgeIcone: null,
            badgeClasse: "badge-verde",
            valorClasse: "",
        },
        {
            titulo: "Divergências",
            valor: `${totais.divergencias} erros`,
            icone: "bi-exclamation-triangle",
            iconeClasse: "icone-vermelho",
            badge: "Em notas validadas",
            badgeIcone: null,
            badgeClasse: "badge-vermelho",
            valorClasse: "valor-vermelho",
        },
        {
            titulo: "Impacto Financeiro",
            valor: formatarMoeda(totais.impacto),
            icone: "bi-funnel-fill",
            iconeClasse: "icone-verde-escuro",
            badge: "Impacto acumulado",
            badgeIcone: null,
            badgeClasse: "badge-vermelho",
            valorClasse: "valor-vermelho",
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
                            <i className="bi bi-calendar3"></i>
                            <span>{dataAtual} •</span>
                        </div>

                        <div className="painel-info d-flex align-items-center gap-2">
                            <i className="bi bi-building"></i>
                            <span>Loja Bom Preço - São Paulo, SP</span>
                        </div>
                    </div>

                    <div className="d-flex align-items-center gap-2 painel-filtros">

                        <div className="filtro-periodo d-flex align-items-center">
                            {periodos.map((periodo, index) => (
                                <button
                                    key={periodo}
                                    type="button"
                                    onClick={() => setPeriodoSelecionado(periodo)}
                                    className={`btn btn-sm filtro-btn ${periodoSelecionado === periodo ? "ativo" : ""
                                        }`}
                                >
                                    {index === 0 && (
                                        <i className="bi bi-calendar3 me-1"></i>
                                    )}

                                    {periodo}
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            className="btn btn-sm filtro-ajustes"
                        >
                            <i className="bi bi-sliders"></i>
                        </button>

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

                    <div className="grafico-container">

                        <ResponsiveContainer width="100%" height="100%">

                            <ComposedChart
                                data={dadosFiltrados}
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
                                        nome === "lancadas"
                                            ? "Notas lançadas"
                                            : nome === "meta"
                                                ? "Meta"
                                                : String(nome),
                                    ]}
                                />

                                <XAxis
                                    dataKey="data"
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
                                    dataKey="lancadas"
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
