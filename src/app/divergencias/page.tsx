
"use client";

import { useEffect, useMemo, useState } from "react";
import DefaultLayout from "@/components/layout/DefaultLayout";
import "./DivergenciasXml.css";
import IdentificacaoLoja from "@/components/layout/IdentificacaoLoja";
import { useUser } from "@/contexts/UserContext";
import { faBuilding } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type {
    Divergencia,
    ItemNotaFiscalDto,
    ItemMovimentacaoErpDto,
    GravidadeDivergencia,
    StatusDivergencia,
} from "@/types/divergencias";

const POR_PAGINA = 6;

type DivergenciaMock = Divergencia & {
    lojaId: string;
};

// Reproduz a lógica do CalculadoraImpactoService do backend.
function calcularImpacto(
    tipoDivergencia: string,
    campoComparado: string,
    itemXml: ItemNotaFiscalDto | null,
    itemErp: ItemMovimentacaoErpDto | null
): number {
    if (tipoDivergencia === "ItemNaoLancadoNoErp" && itemXml) {
        return Math.round(itemXml.quantidade * itemXml.valorUnitario * 100) / 100;
    }

    if (tipoDivergencia === "ItemSemNotaFiscal" && itemErp) {
        return Math.round(itemErp.quantidade * itemErp.valorUnitario * 100) / 100;
    }

    if (!itemXml || !itemErp) return 0;

    let valor = 0;

    switch (campoComparado) {
        case "ValorUnitario":
            valor = Math.abs(itemXml.valorUnitario - itemErp.valorUnitario) * itemXml.quantidade;
            break;
        case "Quantidade":
            valor = Math.abs(itemXml.quantidade - itemErp.quantidade) * itemXml.valorUnitario;
            break;
        case "NCM":
        case "CFOP":
            valor = itemXml.quantidade * itemXml.valorUnitario;
            break;
        case "Unidade":
        case "CodigoProduto":
        default:
            valor = 0;
            break;
    }

    return Math.round(valor * 100) / 100;
}

function criarItem(
    numero: number,
    ean: string,
    quantidade: number,
    valorUnitario: number,
    ncm = "22030000",
    cfop = "5102",
    unidade = "UN"
): ItemNotaFiscalDto {
    return {
        numeroItem: numero,
        codigoProduto: ean,
        ean,
        NCM: ncm,
        CFOP: cfop,
        descricao: `Produto ${numero}`,
        unidade,
        quantidade,
        valorUnitario,
        valorTotal: quantidade * valorUnitario,
    };
}

function criarItemErp(
    xml: ItemNotaFiscalDto,
    quantidade = xml.quantidade,
    valorUnitario = xml.valorUnitario,
    ncm = xml.NCM,
    cfop = xml.CFOP,
    unidade = xml.unidade
): ItemMovimentacaoErpDto {
    return {
        codigoProduto: xml.codigoProduto,
        ean: xml.ean,
        quantidade,
        valorUnitario,
        valorTotal: quantidade * valorUnitario,
        NCM: ncm,
        CFOP: cfop,
        unidade,
    };
}

type ConfiguracaoMock = {
    id: number;
    ean: string;
    tipo: string;
    campo: string;
    xml: ItemNotaFiscalDto | null;
    erp: ItemMovimentacaoErpDto | null;
    valorXml: string | null;
    valorERP: string | null;
    gravidade: GravidadeDivergencia;
    status: StatusDivergencia;
    descricao: string;
    acao: string;
    data: string;
    observacao?: string;
};

function criarDivergencia(config: ConfiguracaoMock): Divergencia {
    const impacto = calcularImpacto(
        config.tipo,
        config.campo,
        config.xml,
        config.erp
    );

    return {
        divergenciaId: `a1000000-0000-4000-8000-${String(config.id).padStart(12, "0")}`,
        comparacaoId: 1000 + config.id,
        numeroItem: config.xml?.numeroItem ?? null,
        codigoProduto: config.xml?.codigoProduto ?? config.erp?.codigoProduto ?? null,
        ean: config.ean || null,
        tipoDivergencia: config.tipo,
        campoComparado: config.campo,
        valorXml: config.valorXml,
        valorERP: config.valorERP,
        gravidade: config.gravidade,
        impactoFinanceiro: impacto,
        status: config.status,
        descricao: config.descricao,
        acaoRecomendada: config.acao,
        dataDeteccao: config.data,
        chaveDocumento: `352611123456780001905500100000${String(config.id).padStart(6, "0")}100000${String(config.id).padStart(6, "0")}`,
        resolvidoPorUsuarioId: config.status >= 3
            ? "b1000001-0000-4000-8000-000000000001"
            : null,
        dataResolucao: config.status >= 3 ? "2026-11-26T12:00:00Z" : null,
        observacao: config.observacao ?? null,
    };
}

const xml1 = criarItem(1, "7891000100103", 10, 25);
const xml2 = criarItem(2, "7891234567890", 15, 12);
const xml3 = criarItem(3, "7894561237890", 20, 8.5);
const xml4 = criarItem(4, "7896543210987", 5, 100);
const xml5 = criarItem(5, "7891112223334", 50, 10);
const xml6 = criarItem(6, "7892223334445", 10, 98.7);
const xml7 = criarItem(7, "7893334445556", 8, 15);
const xml8 = criarItem(8, "7894445556667", 12, 30);
const xml9 = criarItem(9, "7895556667778", 6, 45);
const xml10 = criarItem(10, "7896667778889", 4, 120);
const xml11 = criarItem(11, "7897778889990", 19, 35);
const xml12 = criarItem(12, "7898889990001", 7, 30);

const dadosIniciais: Divergencia[] = [
    criarDivergencia({
        id: 1, ean: xml1.ean, tipo: "DivergenciaCampo", campo: "ValorUnitario",
        xml: xml1, erp: criarItemErp(xml1, 10, 20),
        valorXml: "25,00", valorERP: "20,00", gravidade: "Critica", status: 1,
        descricao: "O valor unitário do produto no XML diverge do valor registrado no ERP.",
        acao: "Conferir o preço negociado com o fornecedor.",
        data: "2026-11-27T08:00:00Z",
    }),
    criarDivergencia({
        id: 2, ean: xml2.ean, tipo: "DivergenciaCampo", campo: "Quantidade",
        xml: xml2, erp: criarItemErp(xml2, 10, 12),
        valorXml: "15", valorERP: "10", gravidade: "Alta", status: 2,
        descricao: "A quantidade informada no XML difere da quantidade registrada no ERP.",
        acao: "Conferir a entrada da mercadoria e o lançamento no sistema.",
        data: "2026-11-27T07:30:00Z",
    }),
    criarDivergencia({
        id: 3, ean: xml3.ean, tipo: "DivergenciaCampo", campo: "CFOP",
        xml: xml3, erp: criarItemErp(xml3, 20, 8.5, xml3.NCM, "5405"),
        valorXml: "5102", valorERP: "5405", gravidade: "Critica", status: 1,
        descricao: "O CFOP informado no XML diverge do código registrado no ERP.",
        acao: "Validar a natureza da operação e o enquadramento fiscal.",
        data: "2026-11-26T14:20:00Z",
    }),
    criarDivergencia({
        id: 4, ean: xml4.ean, tipo: "DivergenciaCampo", campo: "NCM",
        xml: xml4, erp: criarItemErp(xml4, 5, 100, "22021000", "5102"),
        valorXml: "22030000", valorERP: "22021000", gravidade: "Critica", status: 1,
        descricao: "A classificação fiscal do produto apresenta divergência.",
        acao: "Solicitar validação da classificação fiscal do produto.",
        data: "2026-11-26T11:15:00Z",
    }),
    criarDivergencia({
        id: 5, ean: xml5.ean, tipo: "DivergenciaCampo", campo: "Quantidade",
        xml: xml5, erp: criarItemErp(xml5, 55, 10),
        valorXml: "50", valorERP: "55", gravidade: "Media", status: 3,
        descricao: "A quantidade comercial apresenta diferença entre as fontes.",
        acao: "Conferir os registros de recebimento.",
        data: "2026-11-25T10:00:00Z",
        observacao: "Diferença conferida e corrigida.",
    }),
    criarDivergencia({
        id: 6, ean: xml6.ean, tipo: "DivergenciaCampo", campo: "ValorUnitario",
        xml: xml6, erp: criarItemErp(xml6, 10, 134.2),
        valorXml: "98,70", valorERP: "134,20", gravidade: "Alta", status: 1,
        descricao: "O valor unitário comercial apresenta diferença entre XML e ERP.",
        acao: "Conferir o preço negociado e o valor registrado na entrada.",
        data: "2026-11-24T13:00:00Z",
    }),
    criarDivergencia({
        id: 7, ean: xml7.ean, tipo: "DivergenciaCampo", campo: "Unidade",
        xml: xml7, erp: criarItemErp(xml7, 8, 15, xml7.NCM, xml7.CFOP, "CX"),
        valorXml: "UN", valorERP: "CX", gravidade: "Baixa", status: 4,
        descricao: "A unidade de medida apresenta diferença entre XML e ERP.",
        acao: "Verificar a unidade de medida cadastrada para o produto.",
        data: "2026-11-23T15:30:00Z",
        observacao: "Diferença justificada após conferência.",
    }),
    criarDivergencia({
        id: 8, ean: xml8.ean, tipo: "ItemNaoLancadoNoErp", campo: "CodigoProduto",
        xml: xml8, erp: null,
        valorXml: "12 unidades", valorERP: null, gravidade: "Critica", status: 1,
        descricao: "O item presente no XML não foi localizado na movimentação do ERP.",
        acao: "Verificar se o item foi recebido e lançado corretamente.",
        data: "2026-11-23T08:45:00Z",
    }),
    criarDivergencia({
        id: 9, ean: xml9.ean, tipo: "ItemSemNotaFiscal", campo: "CodigoProduto",
        xml: null, erp: criarItemErp(xml9, 6, 45),
        valorXml: null, valorERP: "6 unidades", gravidade: "Alta", status: 2,
        descricao: "Foi localizado um item no ERP sem correspondência no XML.",
        acao: "Verificar a origem do lançamento no sistema.",
        data: "2026-11-22T10:10:00Z",
    }),
    criarDivergencia({
        id: 10, ean: xml10.ean, tipo: "DivergenciaCampo", campo: "ValorUnitario",
        xml: xml10, erp: criarItemErp(xml10, 4, 95),
        valorXml: "120,00", valorERP: "95,00", gravidade: "Critica", status: 1,
        descricao: "O valor unitário do produto apresenta diferença.",
        acao: "Conferir o preço registrado na nota e no ERP.",
        data: "2026-11-21T16:00:00Z",
    }),
    criarDivergencia({
        id: 11, ean: xml11.ean, tipo: "DivergenciaCampo", campo: "Quantidade",
        xml: xml11, erp: criarItemErp(xml11, 20, 35),
        valorXml: "19", valorERP: "20", gravidade: "Baixa", status: 3,
        descricao: "A quantidade tributável apresenta diferença entre as fontes.",
        acao: "Conferir a unidade de medida e a quantidade registrada.",
        data: "2026-11-20T09:30:00Z",
        observacao: "Quantidade ajustada após conferência.",
    }),
    criarDivergencia({
        id: 12, ean: xml12.ean, tipo: "DivergenciaCampo", campo: "NCM",
        xml: xml12, erp: criarItemErp(xml12, 7, 30, "61091000"),
        valorXml: "22030000", valorERP: "61091000", gravidade: "Media", status: 2,
        descricao: "A classificação NCM do produto apresenta divergência.",
        acao: "Solicitar validação da classificação fiscal.",
        data: "2026-11-19T14:45:00Z",
    }),
];

const opcoesGravidade: Array<"Todas" | GravidadeDivergencia> = [
    "Todas", "Critica", "Alta", "Media", "Baixa",
];

const opcoesStatus: Array<"Todos" | StatusDivergencia> = [
    "Todos", 1, 2, 3, 4,
];

const moeda = (valor: number) =>
    valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
    });

const chaveCurta = (chave: string) =>
    `${chave.slice(0, 4)}...${chave.slice(-4)}`;

const nomeGravidade = (gravidade: GravidadeDivergencia) => {
    const nomes: Record<GravidadeDivergencia, string> = {
        Baixa: "Baixa",
        Media: "Média",
        Alta: "Alta",
        Critica: "Crítica",
    };
    return nomes[gravidade];
};

const classeGravidade = (gravidade: GravidadeDivergencia) => {
    const classes: Record<GravidadeDivergencia, string> = {
        Baixa: "baixa",
        Media: "media",
        Alta: "alta",
        Critica: "critica",
    };
    return classes[gravidade];
};

const nomeTipoDivergencia = (item: Divergencia) => {
    if (item.tipoDivergencia === "ItemNaoLancadoNoErp") return "Item não lançado no ERP";
    if (item.tipoDivergencia === "ItemSemNotaFiscal") return "Item sem nota fiscal";

    const nomes: Record<string, string> = {
        ValorUnitario: "Divergência de valores",
        Quantidade: "Divergência de quantidade",
        NCM: "Divergência cadastral",
        CFOP: "Divergência tributária",
        Unidade: "Divergência cadastral",
        CodigoProduto: "Divergência cadastral",
    };
    return nomes[item.campoComparado] ?? "Divergência de dados";
};

const nomeStatus = (status: StatusDivergencia) => {
    const nomes: Record<StatusDivergencia, string> = {
        1: "Aberta",
        2: "Em análise",
        3: "Resolvida",
        4: "Justificada",
    };
    return nomes[status];
};

const classeStatus = (status: StatusDivergencia) => {
    const classes: Record<StatusDivergencia, string> = {
        1: "ativo",
        2: "revisao",
        3: "resolvido",
        4: "resolvido",
    };
    return classes[status];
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
    const {
        lojas,
        lojaSelecionada,
        carregandoLojas,
    } = useUser();

    const [dados, setDados] = useState<Divergencia[]>(dadosIniciais);
    const [busca, setBusca] = useState("");
    const [gravidade, setGravidade] = useState<
        "Todas" | GravidadeDivergencia
    >("Todas");
    const [status, setStatus] = useState<
        "Todos" | StatusDivergencia
    >("Todos");
    const [filtrosAbertos, setFiltrosAbertos] = useState(false);
    const [pagina, setPagina] = useState(1);
    const [selecionadoId, setSelecionadoId] = useState("");
    const [copiado, setCopiado] = useState(false);

    // Distribui os mocks entre as lojas disponíveis.
    const dadosComLoja = useMemo<DivergenciaMock[]>(() => {
        if (lojas.length === 0) return [];

        const lojasOrdenadas = [...lojas].sort((a, b) =>
            a.lojaId.localeCompare(b.lojaId)
        );

        return dados.map((item, index) => ({
            ...item,
            lojaId: lojasOrdenadas[index % lojasOrdenadas.length].lojaId,
        }));
    }, [dados, lojas]);

    // Filtra pela loja selecionada.
    // Quando não há loja selecionada, considera todas as lojas permitidas.
    const dadosDaLoja = useMemo(() => {
        if (!lojaSelecionada) return dadosComLoja;

        return dadosComLoja.filter(
            (item) => item.lojaId === lojaSelecionada.lojaId
        );
    }, [dadosComLoja, lojaSelecionada]);

    // Atualiza seleção e paginação quando a loja muda.
    useEffect(() => {
        setSelecionadoId(dadosDaLoja[0]?.divergenciaId ?? "");
        setPagina(1);
        setCopiado(false);
    }, [lojaSelecionada?.lojaId, lojas]);

    const filtrados = useMemo(() => {
        const termo = busca
            .trim()
            .toLowerCase()
            .replace(/[.\-/]/g, "");

        return dadosDaLoja.filter((item) => {
            const texto = [
                nomeTipoDivergencia(item),
                item.tipoDivergencia,
                item.campoComparado,
                item.codigoProduto ?? "",
                item.ean ?? "",
                item.chaveDocumento,
                item.descricao,
            ]
                .join(" ")
                .toLowerCase()
                .replace(/[.\-/]/g, "");

            const okBusca = termo === "" || texto.includes(termo);
            const okGravidade =
                gravidade === "Todas" || item.gravidade === gravidade;
            const okStatus =
                status === "Todos" || item.status === status;

            return okBusca && okGravidade && okStatus;
        });
    }, [dadosDaLoja, busca, gravidade, status]);

    const totalPaginas = Math.max(
        1,
        Math.ceil(filtrados.length / POR_PAGINA)
    );

    const paginaAtual = Math.min(pagina, totalPaginas);
    const inicio = (paginaAtual - 1) * POR_PAGINA;

    const visiveis = filtrados.slice(inicio, inicio + POR_PAGINA);

    const selecionado =
        dadosDaLoja.find(
            (d) => d.divergenciaId === selecionadoId
        ) ?? null;

    const maiorImpacto = Math.max(
        ...dadosDaLoja.map((d) => d.impactoFinanceiro),
        1
    );

    const resumo = useMemo(
        () => [
            {
                rotulo: "Total",
                valor: dadosDaLoja.length,
                classe: "total",
            },
            {
                rotulo: "Críticas",
                valor: dadosDaLoja.filter(
                    (d) => d.gravidade === "Critica"
                ).length,
                classe: "critica",
            },
            {
                rotulo: "Altas",
                valor: dadosDaLoja.filter(
                    (d) => d.gravidade === "Alta"
                ).length,
                classe: "alta",
            },
            {
                rotulo: "Abertas",
                valor: dadosDaLoja.filter(
                    (d) => d.status === 1
                ).length,
                classe: "revisao",
            },
        ],
        [dadosDaLoja]
    );

    const alterarBusca = (valor: string) => {
        setBusca(valor);
        setPagina(1);
    };

    const alterarGravidade = (
        valor: "Todas" | GravidadeDivergencia
    ) => {
        setGravidade(valor);
        setPagina(1);
    };

    const alterarStatus = (
        valor: "Todos" | StatusDivergencia
    ) => {
        setStatus(valor);
        setPagina(1);
    };

    const limparFiltros = () => {
        setBusca("");
        setGravidade("Todas");
        setStatus("Todos");
        setPagina(1);
    };

    // Simulação local de início de análise.
    const iniciarAnalise = () => {
        if (!selecionado || selecionado.status !== 1) return;

        setDados((atual) =>
            atual.map((d) =>
                d.divergenciaId === selecionado.divergenciaId
                    ? { ...d, status: 2 }
                    : d
            )
        );
    };

    const copiarChave = async () => {
        if (!selecionado) return;

        try {
            await navigator.clipboard.writeText(
                selecionado.chaveDocumento
            );

            setCopiado(true);
            setTimeout(() => setCopiado(false), 1800);
        } catch {
            setCopiado(false);
        }
    };

    const filtrosAtivos =
        busca !== "" ||
        gravidade !== "Todas" ||
        status !== "Todos";

    if (carregandoLojas) {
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

                <div className="row g-3 mb-4">
                    {resumo.map((item) => (
                        <div className="col-6 col-lg-3" key={item.rotulo}>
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

                <div className="d-flex flex-wrap gap-3 mb-3">
                    <div className="dx-busca flex-grow-1">
                        <i className="bi bi-search"></i>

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

                    <div className="dx-select-wrap">
                        <label htmlFor="dx-gravidade">Gravidade:</label>

                        <select
                            id="dx-gravidade"
                            className="form-select"
                            value={gravidade}
                            onChange={(e) =>
                                alterarGravidade(
                                    e.target.value as "Todas" | GravidadeDivergencia
                                )
                            }
                        >
                            {opcoesGravidade.map((op) => (
                                <option key={op} value={op}>
                                    {op === "Todas" ? "Todas" : nomeGravidade(op)}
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
                                    {op === "Todos" ? "Todos" : nomeStatus(op)}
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
                                            <th>Tipo · Campo</th>
                                            <th>Chave</th>
                                            <th>Item</th>
                                            <th className="text-end">Impacto</th>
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

                                        {visiveis.map((item) => {
                                            const largura = Math.max(
                                                8,
                                                (item.impactoFinanceiro / maiorImpacto) * 100
                                            );

                                            return (
                                                <tr
                                                    key={item.divergenciaId}
                                                    className={
                                                        selecionadoId === item.divergenciaId
                                                            ? "selecionada"
                                                            : ""
                                                    }
                                                    onClick={() =>
                                                        setSelecionadoId(item.divergenciaId)
                                                    }
                                                >
                                                    <td>
                                                        <span
                                                            className={`dx-gravidade dx-gravidade-${classeGravidade(item.gravidade)}`}
                                                        >
                                                            <span className="dx-ponto"></span>
                                                            {nomeGravidade(item.gravidade)}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <div className="dx-fornecedor">
                                                            {nomeTipoDivergencia(item)}
                                                        </div>
                                                        <div className="dx-nf">
                                                            {item.campoComparado || "Campo não informado"}
                                                        </div>
                                                    </td>

                                                    <td className="dx-mono">
                                                        {chaveCurta(item.chaveDocumento)}
                                                    </td>

                                                    <td className="dx-mono">
                                                        {item.numeroItem ?? "—"}
                                                    </td>

                                                    <td className="text-end">
                                                        <div className="dx-impacto-valor">
                                                            {moeda(item.impactoFinanceiro)}
                                                        </div>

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
                                            #{selecionado.divergenciaId.slice(0, 8)}
                                            {" · "}
                                            {nomeGravidade(selecionado.gravidade)}
                                        </span>

                                        <span
                                            className={`dx-status dx-status-${classeStatus(selecionado.status)}`}
                                        >
                                            {nomeStatus(selecionado.status)}
                                        </span>
                                    </div>

                                    <h2 className="dx-detalhe-titulo">
                                        {nomeTipoDivergencia(selecionado)}
                                    </h2>

                                    <div className="dx-nf mb-4">
                                        Comparação #{selecionado.comparacaoId}
                                        {selecionado.numeroItem !== null &&
                                            ` · Item ${selecionado.numeroItem}`}
                                    </div>

                                    <div className="dx-linha dx-linha-erro">
                                        <span>Valor no XML</span>
                                        <strong>{selecionado.valorXml ?? "—"}</strong>
                                    </div>

                                    <div className="dx-linha dx-linha-ok">
                                        <span>Valor no ERP</span>
                                        <strong>{selecionado.valorERP ?? "—"}</strong>
                                    </div>

                                    <div className="dx-linha dx-linha-simples">
                                        <span>Campo comparado</span>
                                        <strong>
                                            {selecionado.campoComparado || "Não informado"}
                                        </strong>
                                    </div>

                                    <div className="dx-linha dx-linha-simples">
                                        <span>Impacto financeiro</span>
                                        <strong className="dx-diferenca">
                                            {moeda(selecionado.impactoFinanceiro)}
                                        </strong>
                                    </div>

                                    <div className="dx-linha dx-linha-simples">
                                        <span>Código do produto</span>
                                        <strong>{selecionado.codigoProduto ?? "—"}</strong>
                                    </div>

                                    <div className="dx-linha dx-linha-simples">
                                        <span>EAN</span>
                                        <strong>{selecionado.ean ?? "—"}</strong>
                                    </div>

                                    <div className="dx-linha dx-linha-simples">
                                        <span>Chave de acesso</span>
                                        <strong className="dx-mono">
                                            {chaveCurta(selecionado.chaveDocumento)}
                                        </strong>
                                    </div>

                                    <div className="dx-linha dx-linha-simples">
                                        <span>Data da detecção</span>
                                        <strong>
                                            {new Date(selecionado.dataDeteccao).toLocaleDateString("pt-BR")}
                                        </strong>
                                    </div>

                                    {selecionado.descricao && (
                                        <div className="mt-3">
                                            <span className="dx-filtros-label">Descrição</span>
                                            <p className="mb-0 mt-2">
                                                {selecionado.descricao}
                                            </p>
                                        </div>
                                    )}

                                    {selecionado.acaoRecomendada && (
                                        <div className="mt-3">
                                            <span className="dx-filtros-label">
                                                Ação recomendada
                                            </span>
                                            <p className="mb-0 mt-2">
                                                {selecionado.acaoRecomendada}
                                            </p>
                                        </div>
                                    )}

                                    {selecionado.observacao && (
                                        <div className="mt-3">
                                            <span className="dx-filtros-label">
                                                Observação
                                            </span>
                                            <p className="mb-0 mt-2">
                                                {selecionado.observacao}
                                            </p>
                                        </div>
                                    )}

                                    <div className="row g-2 mt-3">
                                        <div className="col-6">
                                            <button
                                                type="button"
                                                className="btn dx-btn-secundario w-100"
                                                onClick={iniciarAnalise}
                                                disabled={selecionado.status !== 1}
                                            >
                                                Iniciar análise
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
                                                        <i className="bi bi-check2 me-1"></i>
                                                        Copiada
                                                    </>
                                                ) : (
                                                    <>
                                                        <i className="bi bi-clipboard me-1"></i>
                                                        Copiar chave
                                                    </>
                                                )}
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
            </div>
        </DefaultLayout>
    );
}
