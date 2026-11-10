"use client";

import { useMemo, useState } from "react";
import DefaultLayout from "@/components/layout/DefaultLayout";
import "./DivergenciasXml.css";

type Gravidade = "Crítica" | "Alta" | "Média" | "Baixa";
type Status = "Ativo" | "Em revisão" | "Resolvido";

type Divergencia = {
    id: string;
    gravidade: Gravidade;
    fornecedor: string;
    nf: string;
    chave: string;
    cfop: string;
    icmsXml: number;
    icmsEsperado: number;
    status: Status;
};

const POR_PAGINA = 6;

const dadosIniciais: Divergencia[] = [
    {
        id: "APT-94021",
        gravidade: "Crítica",
        fornecedor: "ACME Distribuidora S/A",
        nf: "482.910",
        chave: "35240612345678000190550010004829101000048210",
        cfop: "6.102",
        icmsXml: 20888,
        icmsEsperado: 35808,
        status: "Ativo",
    },
    {
        id: "APT-94022",
        gravidade: "Crítica",
        fornecedor: "PetroLog Transportes Ltda",
        nf: "194.022",
        chave: "33240698765432000110550010001940221000058190",
        cfop: "5.352",
        icmsXml: 12400,
        icmsEsperado: 18730,
        status: "Ativo",
    },
    {
        id: "APT-94023",
        gravidade: "Alta",
        fornecedor: "Inova Componentes Eletrônicos",
        nf: "812.940",
        chave: "35240611223344000155550010008129401000030120",
        cfop: "5.101",
        icmsXml: 8120,
        icmsEsperado: 10950,
        status: "Em revisão",
    },
    {
        id: "APT-94024",
        gravidade: "Crítica",
        fornecedor: "Metalúrgica Triângulo S/A",
        nf: "048.920",
        chave: "31240655443322000166550010000489201000049100",
        cfop: "6.101",
        icmsXml: 31200,
        icmsEsperado: 44980,
        status: "Ativo",
    },
    {
        id: "APT-94025",
        gravidade: "Média",
        fornecedor: "Comercial Paulista de Alimentos",
        nf: "553.012",
        chave: "31240612312312000177550010005530121000038400",
        cfop: "5.405",
        icmsXml: 4310,
        icmsEsperado: 5120,
        status: "Resolvido",
    },
    {
        id: "APT-94026",
        gravidade: "Alta",
        fornecedor: "Paraná Embalagens Industriais",
        nf: "291.840",
        chave: "41240645645645000188550010002918401000073610",
        cfop: "1.949",
        icmsXml: 9870,
        icmsEsperado: 13420,
        status: "Ativo",
    },
    {
        id: "APT-94027",
        gravidade: "Baixa",
        fornecedor: "Souza & Filhos Atacadista",
        nf: "120.455",
        chave: "35240677889900000122550010001204551000011270",
        cfop: "5.102",
        icmsXml: 2150,
        icmsEsperado: 2390,
        status: "Resolvido",
    },
    {
        id: "APT-94028",
        gravidade: "Média",
        fornecedor: "Nordeste Bebidas e Conservas",
        nf: "730.118",
        chave: "26240611122233000144550010007301181000092250",
        cfop: "6.108",
        icmsXml: 6740,
        icmsEsperado: 8210,
        status: "Em revisão",
    },
    {
        id: "APT-94029",
        gravidade: "Alta",
        fornecedor: "Sul Química Industrial",
        nf: "340.771",
        chave: "43240655566677000133550010003407711000064480",
        cfop: "6.152",
        icmsXml: 15300,
        icmsEsperado: 19840,
        status: "Ativo",
    },
    {
        id: "APT-94030",
        gravidade: "Crítica",
        fornecedor: "Brasil Aço e Ferragens",
        nf: "905.330",
        chave: "35240699988877000111550010009053301000027730",
        cfop: "5.949",
        icmsXml: 27650,
        icmsEsperado: 38210,
        status: "Ativo",
    },
    {
        id: "APT-94031",
        gravidade: "Baixa",
        fornecedor: "Distribuidora Vale Verde",
        nf: "611.204",
        chave: "31240633344455000199550010006112041000085510",
        cfop: "5.405",
        icmsXml: 1980,
        icmsEsperado: 2100,
        status: "Resolvido",
    },
    {
        id: "APT-94032",
        gravidade: "Média",
        fornecedor: "Têxtil Horizonte Ltda",
        nf: "072.689",
        chave: "35240622233344000155550010000726891000046690",
        cfop: "6.102",
        icmsXml: 5420,
        icmsEsperado: 6890,
        status: "Em revisão",
    },
];

const opcoesGravidade: Array<"Todas" | Gravidade> = ["Todas", "Crítica", "Alta", "Média", "Baixa"];
const opcoesStatus: Array<"Todos" | Status> = ["Todos", "Ativo", "Em revisão", "Resolvido"];

const moeda = (valor: number) =>
    valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const chaveCurta = (chave: string) => `${chave.slice(0, 4)}...${chave.slice(-4)}`;

const classeGravidade = (g: Gravidade) => {
    if (g === "Crítica") return "critica";
    if (g === "Alta") return "alta";
    if (g === "Média") return "media";
    return "baixa";
};

const classeStatus = (s: Status) => {
    if (s === "Ativo") return "ativo";
    if (s === "Em revisão") return "revisao";
    return "resolvido";
};

const montarPaginas = (atual: number, total: number): Array<number | string> => {
    if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
    const paginas: Array<number | string> = [1];
    if (atual > 3) paginas.push("...e1");
    for (let p = Math.max(2, atual - 1); p <= Math.min(total - 1, atual + 1); p++) {
        paginas.push(p);
    }
    if (atual < total - 2) paginas.push("...e2");
    paginas.push(total);
    return paginas;
};

export default function DivergenciasXml() {
    const [dados, setDados] = useState<Divergencia[]>(dadosIniciais);
    const [busca, setBusca] = useState("");
    const [gravidade, setGravidade] = useState<"Todas" | Gravidade>("Todas");
    const [status, setStatus] = useState<"Todos" | Status>("Todos");
    const [filtrosAbertos, setFiltrosAbertos] = useState(false);
    const [pagina, setPagina] = useState(1);
    const [selecionadoId, setSelecionadoId] = useState<string>(dadosIniciais[0].id);
    const [copiado, setCopiado] = useState(false);

    const filtrados = useMemo(() => {
        const termo = busca.trim().toLowerCase().replace(/[.\-/]/g, "");
        return dados.filter((item) => {
            const texto = `${item.fornecedor} ${item.nf} ${item.chave}`
                .toLowerCase()
                .replace(/[.\-/]/g, "");
            const okBusca = termo === "" || texto.includes(termo);
            const okGravidade = gravidade === "Todas" || item.gravidade === gravidade;
            const okStatus = status === "Todos" || item.status === status;
            return okBusca && okGravidade && okStatus;
        });
    }, [dados, busca, gravidade, status]);

    const totalPaginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
    const paginaAtual = Math.min(pagina, totalPaginas);
    const inicio = (paginaAtual - 1) * POR_PAGINA;
    const visiveis = filtrados.slice(inicio, inicio + POR_PAGINA);

    const selecionado = dados.find((d) => d.id === selecionadoId) ?? null;
    const maiorImpacto = Math.max(...dados.map((d) => d.icmsEsperado - d.icmsXml), 1);

    const resumo = useMemo(
        () => [
            { rotulo: "Total", valor: dados.length, classe: "total" },
            { rotulo: "Críticas", valor: dados.filter((d) => d.gravidade === "Crítica").length, classe: "critica" },
            { rotulo: "Altas", valor: dados.filter((d) => d.gravidade === "Alta").length, classe: "alta" },
            { rotulo: "Em revisão", valor: dados.filter((d) => d.status === "Em revisão").length, classe: "revisao" },
        ],
        [dados]
    );

    const alterarBusca = (valor: string) => {
        setBusca(valor);
        setPagina(1);
    };

    const alterarGravidade = (valor: "Todas" | Gravidade) => {
        setGravidade(valor);
        setPagina(1);
    };

    const alterarStatus = (valor: "Todos" | Status) => {
        setStatus(valor);
        setPagina(1);
    };

    const limparFiltros = () => {
        setBusca("");
        setGravidade("Todas");
        setStatus("Todos");
        setPagina(1);
    };

    const solicitarRevisao = () => {
        if (!selecionado) return;
        setDados((atual) =>
            atual.map((d) => (d.id === selecionado.id ? { ...d, status: "Em revisão" } : d))
        );
    };

    const copiarChave = async () => {
        if (!selecionado) return;
        try {
            await navigator.clipboard.writeText(selecionado.chave);
            setCopiado(true);
            setTimeout(() => setCopiado(false), 1800);
        } catch {
            setCopiado(false);
        }
    };

    const filtrosAtivos = busca !== "" || gravidade !== "Todas" || status !== "Todos";

    return (
        <DefaultLayout>
            <div className="dx container-fluid py-4 px-4">
                <div className="mb-4">
                    <h1 className="dx-titulo mb-2">Divergências em XMLs fiscais</h1>
                    <div className="dx-subtitulo d-flex align-items-center gap-2">
                        <i className="bi bi-building"></i>
                        <span>Rede Bom Preço - São Paulo, SP</span>
                    </div>
                </div>

                <div className="row g-3 mb-4">
                    {resumo.map((item) => (
                        <div className="col-6 col-lg-3" key={item.rotulo}>
                            <div className={`dx-resumo dx-resumo-${item.classe}`}>
                                <span className="dx-resumo-rotulo">{item.rotulo}</span>
                                <strong className="dx-resumo-valor">{item.valor}</strong>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="d-flex flex-wrap gap-3 mb-3">
                    <div className="dx-busca flex-grow-1">
                        <i className="bi bi-search"></i>
                        <input
                            type="text"
                            value={busca}
                            onChange={(e) => alterarBusca(e.target.value)}
                            placeholder="Chave, nº da nota ou CNPJ"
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

                    <div className="dx-select-wrap">
                        <label htmlFor="dx-gravidade">Gravidade:</label>
                        <select
                            id="dx-gravidade"
                            className="form-select"
                            value={gravidade}
                            onChange={(e) => alterarGravidade(e.target.value as "Todas" | Gravidade)}
                        >
                            {opcoesGravidade.map((op) => (
                                <option key={op} value={op}>
                                    {op === "Todas" ? "todas" : op}
                                </option>
                            ))}
                        </select>
                    </div>

                    <button
                        type="button"
                        className={`btn dx-btn-filtros ${filtrosAbertos ? "aberto" : ""}`}
                        onClick={() => setFiltrosAbertos((v) => !v)}
                    >
                        <i className="bi bi-sliders me-2"></i>
                        Mais filtros
                    </button>
                </div>

                {filtrosAbertos && (
                    <div className="dx-filtros-extra mb-3">
                        <div className="d-flex flex-wrap align-items-center gap-2">
                            <span className="dx-filtros-label">Status</span>
                            {opcoesStatus.map((op) => (
                                <button
                                    key={op}
                                    type="button"
                                    className={`dx-chip ${status === op ? "ativo" : ""}`}
                                    onClick={() => alterarStatus(op)}
                                >
                                    {op}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                <div className="row g-4 align-items-start">
                    <div className="col-12 col-xl-8">
                        <div className="dx-tabela-card">
                            <div className="table-responsive">
                                <table className="dx-tabela">
                                    <thead>
                                    <tr>
                                        <th>Gravidade</th>
                                        <th>Fornecedor · NF</th>
                                        <th>Chave</th>
                                        <th>CFOP</th>
                                        <th className="text-end">Impacto</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {visiveis.length === 0 && (
                                        <tr>
                                            <td colSpan={5}>
                                                <div className="dx-vazio">
                                                    <i className="bi bi-inbox"></i>
                                                    <p className="mb-2">Nenhuma divergência encontrada.</p>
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
                                    {visiveis.map((item) => {
                                        const impacto = item.icmsEsperado - item.icmsXml;
                                        const largura = Math.max(8, (impacto / maiorImpacto) * 100);
                                        return (
                                            <tr
                                                key={item.id}
                                                className={selecionadoId === item.id ? "selecionada" : ""}
                                                onClick={() => setSelecionadoId(item.id)}
                                            >
                                                <td>
                                                        <span className={`dx-gravidade dx-gravidade-${classeGravidade(item.gravidade)}`}>
                                                            <span className="dx-ponto"></span>
                                                            {item.gravidade}
                                                        </span>
                                                </td>
                                                <td>
                                                    <div className="dx-fornecedor">{item.fornecedor}</div>
                                                    <div className="dx-nf">NF {item.nf}</div>
                                                </td>
                                                <td className="dx-mono">{chaveCurta(item.chave)}</td>
                                                <td className="dx-mono">{item.cfop}</td>
                                                <td className="text-end">
                                                    <div className="dx-impacto-valor">{moeda(impacto)}</div>
                                                    <div className="dx-impacto-barra">
                                                            <span
                                                                className={`dx-impacto-preenchimento dx-gravidade-${classeGravidade(item.gravidade)}`}
                                                                style={{ width: `${largura}%` }}
                                                            ></span>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    </tbody>
                                </table>
                            </div>

                            <div className="dx-rodape d-flex flex-wrap justify-content-between align-items-center gap-2">
                                <span className="dx-rodape-texto">
                                    {filtrados.length === 0
                                        ? "0 resultados"
                                        : `${inicio + 1}–${inicio + visiveis.length} de ${filtrados.length} · página ${paginaAtual} de ${totalPaginas}`}
                                </span>

                                <div className="dx-paginacao d-flex align-items-center gap-1">
                                    <button
                                        type="button"
                                        className="dx-pag-btn"
                                        disabled={paginaAtual === 1}
                                        onClick={() => setPagina(1)}
                                        aria-label="Primeira página"
                                    >
                                        <i className="bi bi-chevron-double-left"></i>
                                    </button>
                                    <button
                                        type="button"
                                        className="dx-pag-btn"
                                        disabled={paginaAtual === 1}
                                        onClick={() => setPagina(paginaAtual - 1)}
                                        aria-label="Página anterior"
                                    >
                                        <i className="bi bi-chevron-left"></i>
                                    </button>

                                    {montarPaginas(paginaAtual, totalPaginas).map((p) =>
                                        typeof p === "number" ? (
                                            <button
                                                key={p}
                                                type="button"
                                                className={`dx-pag-btn ${p === paginaAtual ? "ativo" : ""}`}
                                                onClick={() => setPagina(p)}
                                            >
                                                {p}
                                            </button>
                                        ) : (
                                            <span key={p} className="dx-pag-reticencias">
                                                …
                                            </span>
                                        )
                                    )}

                                    <button
                                        type="button"
                                        className="dx-pag-btn"
                                        disabled={paginaAtual === totalPaginas}
                                        onClick={() => setPagina(paginaAtual + 1)}
                                        aria-label="Próxima página"
                                    >
                                        <i className="bi bi-chevron-right"></i>
                                    </button>
                                    <button
                                        type="button"
                                        className="dx-pag-btn"
                                        disabled={paginaAtual === totalPaginas}
                                        onClick={() => setPagina(totalPaginas)}
                                        aria-label="Última página"
                                    >
                                        <i className="bi bi-chevron-double-right"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-12 col-xl-4">
                        <aside className="dx-detalhe">
                            {selecionado ? (
                                <>
                                    <div className="d-flex justify-content-between align-items-center mb-3">
                                        <span className="dx-detalhe-id">
                                            #{selecionado.id} · {selecionado.gravidade}
                                        </span>
                                        <span className={`dx-status dx-status-${classeStatus(selecionado.status)}`}>
                                            {selecionado.status}
                                        </span>
                                    </div>

                                    <h2 className="dx-detalhe-titulo">{selecionado.fornecedor}</h2>
                                    <div className="dx-nf mb-4">NF {selecionado.nf} · CFOP {selecionado.cfop}</div>

                                    <div className="dx-linha dx-linha-erro">
                                        <span>vICMS no XML</span>
                                        <strong>{moeda(selecionado.icmsXml)}</strong>
                                    </div>
                                    <div className="dx-linha dx-linha-ok">
                                        <span>vICMS esperado</span>
                                        <strong>{moeda(selecionado.icmsEsperado)}</strong>
                                    </div>
                                    <div className="dx-linha dx-linha-simples">
                                        <span>Diferença</span>
                                        <strong className="dx-diferenca">
                                            {moeda(selecionado.icmsEsperado - selecionado.icmsXml)}
                                        </strong>
                                    </div>
                                    <div className="dx-linha dx-linha-simples">
                                        <span>Status</span>
                                        <strong>{selecionado.status}</strong>
                                    </div>
                                    <div className="dx-linha dx-linha-simples">
                                        <span>Chave de acesso</span>
                                        <strong className="dx-mono">{chaveCurta(selecionado.chave)}</strong>
                                    </div>

                                    <div className="row g-2 mt-3">
                                        <div className="col-6">
                                            <button
                                                type="button"
                                                className="btn dx-btn-secundario w-100"
                                                onClick={solicitarRevisao}
                                                disabled={selecionado.status !== "Ativo"}
                                            >
                                                Solicitar Revisão
                                            </button>
                                        </div>
                                        <div className="col-6">
                                            <button
                                                type="button"
                                                className="btn dx-btn-secundario w-100"
                                                onClick={copiarChave}
                                            >
                                                {copiado ? (
                                                    <>
                                                        <i className="bi bi-check2 me-1"></i>Copiada
                                                    </>
                                                ) : (
                                                    <>
                                                        <i className="bi bi-clipboard me-1"></i>Copiar chave
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>

                                </>
                            ) : (
                                <div className="dx-vazio">
                                    <i className="bi bi-hand-index"></i>
                                    <p className="mb-0">Selecione uma divergência para ver os detalhes.</p>
                                </div>
                            )}
                        </aside>
                    </div>
                </div>
            </div>
        </DefaultLayout>
    );
}