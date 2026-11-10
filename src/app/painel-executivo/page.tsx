'use client'

import DefaultLayout from "@/components/layout/DefaultLayout";
import {
    ComposedChart,
    Area,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    ResponsiveContainer,
} from "recharts";
import "./PainelExecutivo.css";

const dadosGrafico = [
    { mes: "Junho", lancadas: 1000, meta: 1000 },
    { mes: "Julho", lancadas: 1200, meta: 1200 },
    { mes: "Agosto", lancadas: 1400, meta: 1400 },
    { mes: "Setembro", lancadas: 1430, meta: 1430 },
    { mes: "Outubro", lancadas: 1460, meta: 1460 },
    { mes: "Novembro", lancadas: 1620, meta: 1620 },
    { mes: "Dezembro", lancadas: 1620, meta: 1620 },
];

const periodos = ["Últimos 30 dias", "Trimestre", "Semestre"];

const cards = [
    {
        titulo: "Notas Mensais",
        valor: "1400",
        icone: "bi-journal-text",
        iconeClasse: "icone-dourado",
        badge: "+14,2%",
        badgeIcone: "bi-graph-up-arrow",
        badgeClasse: "badge-amarelo",
        valorClasse: "",
    },
    {
        titulo: "Notas Validadas",
        valor: "1390",
        icone: "bi-patch-check",
        iconeClasse: "icone-verde",
        badge: "Meta: 1600 (95%)",
        badgeIcone: null,
        badgeClasse: "badge-verde",
        valorClasse: "",
    },
    {
        titulo: "Divergencias",
        valor: "25 erros",
        icone: "bi-exclamation-triangle",
        iconeClasse: "icone-vermelho",
        badge: "Em notas validadas",
        badgeIcone: null,
        badgeClasse: "badge-vermelho",
        valorClasse: "valor-vermelho",
    },
    {
        titulo: "Impacto Financeiro",
        valor: "R$ 3.420.000,00",
        icone: "bi-funnel-fill",
        iconeClasse: "icone-verde-escuro",
        badge: "Em Déficit",
        badgeIcone: null,
        badgeClasse: "badge-vermelho",
        valorClasse: "valor-vermelho",
    },
];

export default function PainelExecutivo() {
    return (
        <DefaultLayout>
            <div className="painel-executivo container-fluid py-4 px-4">
                <div className="d-flex flex-wrap justify-content-between align-items-start mb-4 gap-3">
                    <div>
                        <h1 className="painel-titulo mb-2">Painel Executivo</h1>
                        <div className="painel-info d-flex align-items-center gap-2 mb-1">
                            <i className="bi bi-calendar3"></i>
                            <span>Sexta-feira, 9 de Outubro de 2026 •</span>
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
                                    className={`btn btn-sm filtro-btn ${index === 0 ? "ativo" : ""}`}
                                >
                                    {index === 0 && <i className="bi bi-calendar3 me-1"></i>}
                                    {periodo}
                                </button>
                            ))}
                        </div>
                        <button type="button" className="btn btn-sm filtro-ajustes">
                            <i className="bi bi-sliders"></i>
                        </button>
                    </div>

                    <div className="d-flex align-items-end ms-auto pt-5">
                        <button type="button" className="btn btn-exportar">
                            Exportar para planilha
                        </button>
                    </div>
                </div>

                <div className="row g-3 mb-5">
                    {cards.map((card) => (
                        <div className="col-12 col-md-6 col-xl-3" key={card.titulo}>
                            <div className="card-indicador h-100">
                                <div className="d-flex justify-content-between align-items-start">
                                    <span className="card-titulo">{card.titulo}</span>
                                    <i className={`bi ${card.icone} ${card.iconeClasse}`}></i>
                                </div>
                                <div className={`card-valor ${card.valorClasse}`}>{card.valor}</div>
                                <span className={`card-badge ${card.badgeClasse}`}>
                                    {card.badgeIcone && <i className={`bi ${card.badgeIcone} me-1`}></i>}
                                    {card.badge}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="card-grafico">
                    <div className="d-flex flex-wrap justify-content-between align-items-start mb-4 gap-3">
                        <div>
                            <span className="grafico-subtitulo">DESEMPENHO FINANCEIRO</span>
                            <h2 className="grafico-titulo mb-0">Evolução do lançamento de notas</h2>
                        </div>
                        <div className="grafico-legenda d-flex align-items-center gap-3">
                            <span className="d-flex align-items-center gap-1">
                                <span className="legenda-ponto"></span>
                                Lancadas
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
                                data={dadosGrafico}
                                margin={{ top: 20, right: 30, left: 0, bottom: 10 }}
                            >
                                <defs>
                                    <linearGradient id="gradienteArea" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#0f3d2e" stopOpacity={0.25} />
                                        <stop offset="100%" stopColor="#0f3d2e" stopOpacity={0.02} />
                                    </linearGradient>
                                    <linearGradient id="gradienteBarra" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#b8934f" />
                                        <stop offset="100%" stopColor="#e3d3ae" />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid
                                    strokeDasharray="2 4"
                                    vertical={false}
                                    stroke="#d9d6c8"
                                />
                                <XAxis
                                    dataKey="mes"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: "#2b2b2b", fontSize: 13 }}
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    domain={[800, 1700]}
                                    ticks={[1000, 1200, 1400, 1600]}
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