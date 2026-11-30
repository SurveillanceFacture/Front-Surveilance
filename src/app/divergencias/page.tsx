
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import DefaultLayout from "@/components/layout/DefaultLayout";
import IdentificacaoLoja from "@/components/layout/IdentificacaoLoja";
import { useUser } from "@/contexts/UserContext";
import { faBuilding } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import "./DivergenciasXml.css";

import type {
    DivergenciaApiDto,
    DivergenciaListaApiDto,
    GravidadeDivergencia,
    StatusDivergencia,
} from "@/types/divergencias";

import { divergenciasService } from "@/services/divergenciasService";

const POR_PAGINA = 6;

type ModalAcao = "resolver" | "justificar" | null;

const opcoesGravidade: Array<"Todas" | GravidadeDivergencia> = [
    "Todas",
    "Critica",
    "Alta",
    "Media",
    "Baixa",
];

const opcoesStatus: Array<"Todos" | StatusDivergencia> = [
    "Todos",
    "Aberta",
    "EmAnalise",
    "Resolvida",
    "Justificada",
];

const moeda = (valor: number | null) => {
    if (valor === null) return "—";

    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
    });
};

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

const nomeStatus = (status: StatusDivergencia) => {
    const nomes: Record<StatusDivergencia, string> = {
        Aberta: "Aberta",
        EmAnalise: "Em análise",
        Resolvida: "Resolvida",
        Justificada: "Justificada",
    };

    return nomes[status];
};

const classeStatus = (status: StatusDivergencia) => {
    const classes: Record<StatusDivergencia, string> = {
        Aberta: "ativo",
        EmAnalise: "revisao",
        Resolvida: "resolvido",
        Justificada: "resolvido",
    };

    return classes[status];
};

const nomeTipoDivergencia = (campo: string) => {
    const nomes: Record<string, string> = {
        ValorUnitario: "Divergência de valores",
        ValorTotal: "Divergência de valores",
        Quantidade: "Divergência de quantidade",
        DescricaoProduto: "Divergência cadastral",
        CodigoProduto: "Divergência cadastral",
        NCM: "Divergência tributária",
        CFOP: "Divergência tributária",
        Unidade: "Divergência cadastral",
    };

    return nomes[campo] ?? "Divergência de dados";
};

const montarPaginas = (
    atual: number,
    total: number
): Array<number | string> => {
    if (total <= 5) {
        return Array.from({ length: total }, (_, i) => i + 1);
    }

    const paginas: Array<number | string> = [1];

    if (atual > 3) paginas.push("...e1");

    for (
        let p = Math.max(2, atual - 1);
        p <= Math.min(total - 1, atual + 1);
        p++
    ) {
        paginas.push(p);
    }

    if (atual < total - 2) paginas.push("...e2");

    paginas.push(total);

    return paginas;
};

export default function DivergenciasXml() {
    const { lojaSelecionada, carregandoLojas } = useUser();

    const [dados, setDados] = useState<DivergenciaListaApiDto[]>([]);
    const [detalhe, setDetalhe] = useState<DivergenciaApiDto | null>(null);

    const [carregando, setCarregando] = useState(true);
    const [carregandoDetalhe, setCarregandoDetalhe] = useState(false);
    const [processandoAcao, setProcessandoAcao] = useState(false);

    const [erro, setErro] = useState("");
    const [erroDetalhe, setErroDetalhe] = useState("");
    const [erroAcao, setErroAcao] = useState("");

    const [busca, setBusca] = useState("");
    const [gravidade, setGravidade] =
        useState<"Todas" | GravidadeDivergencia>("Todas");

    const [status, setStatus] =
        useState<"Todos" | StatusDivergencia>("Todos");

    const [filtrosAbertos, setFiltrosAbertos] = useState(false);
    const filtrosAtivos =
    busca.trim() !== "" ||
    gravidade !== "Todas" ||
    status !== "Todos";
    const [pagina, setPagina] = useState(1);

    const [selecionadoId, setSelecionadoId] = useState<number | null>(null);
    const [copiado, setCopiado] = useState(false);

    // Controle do modal de resolução e justificativa.
    const [modalAcao, setModalAcao] = useState<ModalAcao>(null);
    const [observacao, setObservacao] = useState("");

    // Busca a listagem na API.
    const carregarDivergencias = useCallback(async () => {
        try {
            setErro("");

            const resposta = await divergenciasService.listar(1, 20);

            setDados(resposta.itens);
        } catch (error) {
            console.error("Erro ao carregar divergências:", error);
            setErro("Não foi possível carregar as divergências.");
        } finally {
            setCarregando(false);
        }
    }, []);

    useEffect(() => {
        carregarDivergencias();
    }, [carregarDivergencias]);

    // Filtra os registros pela loja selecionada.
    const dadosDaLoja = useMemo(() => {
        if (!lojaSelecionada) return dados;

        return dados.filter(
            (item) => item.lojaId === lojaSelecionada.lojaId
        );
    }, [dados, lojaSelecionada]);

    // Mantém uma divergência selecionada.
    useEffect(() => {
        const primeiroId = dadosDaLoja[0]?.divergenciaId ?? null;

        setSelecionadoId((atual) => {
            if (
                atual !== null &&
                dadosDaLoja.some((item) => item.divergenciaId === atual)
            ) {
                return atual;
            }

            return primeiroId;
        });

        setPagina(1);
    }, [lojaSelecionada?.lojaId, dadosDaLoja]);

    // Busca os detalhes completos do registro selecionado.
    const carregarDetalhe = useCallback(async (id: number) => {
        try {
            setCarregandoDetalhe(true);
            setErroDetalhe("");

            const resposta = await divergenciasService.obterPorId(id);

            setDetalhe(resposta);
        } catch (error) {
            console.error("Erro ao carregar detalhes:", error);
            setErroDetalhe(
                "Não foi possível carregar os detalhes desta divergência."
            );
            setDetalhe(null);
        } finally {
            setCarregandoDetalhe(false);
        }
    }, []);

    useEffect(() => {
        if (selecionadoId === null) {
            setDetalhe(null);
            setErroDetalhe("");
            return;
        }

        let cancelado = false;

        const buscar = async () => {
            try {
                setCarregandoDetalhe(true);
                setErroDetalhe("");
                setDetalhe(null);

                const resposta =
                    await divergenciasService.obterPorId(selecionadoId);

                if (!cancelado) {
                    setDetalhe(resposta);
                }
            } catch (error) {
                console.error("Erro ao carregar detalhes:", error);

                if (!cancelado) {
                    setErroDetalhe(
                        "Não foi possível carregar os detalhes desta divergência."
                    );
                }
            } finally {
                if (!cancelado) {
                    setCarregandoDetalhe(false);
                }
            }
        };

        buscar();

        return () => {
            cancelado = true;
        };
    }, [selecionadoId]);

    // Pesquisa e filtros.
    const filtrados = useMemo(() => {
        const termo = busca
            .trim()
            .toLowerCase()
            .replace(/[.\-/]/g, "");

        return dadosDaLoja.filter((item) => {
            const texto = [
                item.codigo,
                item.campo,
                item.ean ?? "",
                item.chaveAcesso,
                item.numeroNota,
                item.nomeEmitente ?? "",
                item.cnpjEmitente ?? "",
                item.numeroItem ?? "",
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

    // Seleciona um registro visível caso o atual deixe de aparecer nos filtros.
    useEffect(() => {
        if (
            selecionadoId !== null &&
            !filtrados.some((item) => item.divergenciaId === selecionadoId)
        ) {
            setSelecionadoId(visiveis[0]?.divergenciaId ?? null);
        }
    }, [filtrados, selecionadoId, visiveis]);

    const selecionado =
        dadosDaLoja.find(
            (item) => item.divergenciaId === selecionadoId
        ) ?? null;

    // Cards de resumo.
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
                    (d) => d.status === "Aberta"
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

    // Inicia a análise: Aberta -> EmAnalise.
    const iniciarAnalise = async () => {
        if (!selecionado || selecionado.status !== "Aberta") return;

        try {
            setProcessandoAcao(true);
            setErro("");

            await divergenciasService.iniciarRevisao(
                selecionado.divergenciaId
            );

            await carregarDivergencias();
            await carregarDetalhe(selecionado.divergenciaId);
        } catch (error) {
            console.error("Erro ao iniciar análise:", error);
            setErro("Não foi possível iniciar a análise.");
        } finally {
            setProcessandoAcao(false);
        }
    };

    // Abre o modal de resolver ou justificar.
    const abrirModalAcao = (acao: Exclude<ModalAcao, null>) => {
        setModalAcao(acao);
        setObservacao("");
        setErroAcao("");
    };

    const fecharModalAcao = () => {
        if (processandoAcao) return;

        setModalAcao(null);
        setObservacao("");
        setErroAcao("");
    };

    // Executa Resolver ou Justificar na API.
    const executarAcao = async () => {
        if (!selecionado || !modalAcao) return;

        if (!observacao.trim()) {
            setErroAcao("Informe uma observação antes de continuar.");
            return;
        }

        try {
            setProcessandoAcao(true);
            setErroAcao("");

            const id = selecionado.divergenciaId;

            if (modalAcao === "resolver") {
                await divergenciasService.resolver(
                    id,
                    observacao.trim()
                );
            } else {
                await divergenciasService.justificar(
                    id,
                    observacao.trim()
                );
            }

            // Atualiza listagem e detalhes após a resposta da API.
            await carregarDivergencias();
            await carregarDetalhe(id);

            setModalAcao(null);
            setObservacao("");
        } catch (error) {
            console.error("Erro ao atualizar divergência:", error);

            setErroAcao(
                "Não foi possível atualizar a divergência. Verifique se ela ainda está em análise e tente novamente."
            );
        } finally {
            setProcessandoAcao(false);
        }
    };

    // Copia a chave de acesso.
    const copiarChave = async () => {
        if (!detalhe) return;

        try {
            await navigator.clipboard.writeText(detalhe.chaveAcesso);

            setCopiado(true);
            window.setTimeout(() => setCopiado(false), 1800);
        } catch (error) {
            console.error("Erro ao copiar chave:", error);
            setCopiado(false);
        }
    };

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

                {erro && (
                    <div className="alert alert-danger" role="alert">
                        {erro}
                    </div>
                )}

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
                                    {op === "Todas"
                                        ? "Todas"
                                        : nomeGravidade(op)}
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

                                        {visiveis.map((item) => (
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
                                                        {nomeTipoDivergencia(item.campo)}
                                                    </div>

                                                    <div className="dx-nf">
                                                        {item.campo}
                                                    </div>
                                                </td>

                                                <td className="dx-mono">
                                                    {chaveCurta(item.chaveAcesso)}
                                                </td>

                                                <td className="dx-mono">
                                                    {item.numeroItem ?? "—"}
                                                </td>

                                                <td className="text-end">
                                                    <div className="dx-impacto-valor">
                                                        —
                                                    </div>

                                                    <div className="dx-nf">
                                                        Consultar detalhes
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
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
                            {carregandoDetalhe ? (
                                <div className="dx-vazio">
                                    <p className="mb-0">
                                        Carregando detalhes...
                                    </p>
                                </div>
                            ) : erroDetalhe ? (
                                <div className="dx-vazio">
                                    <p className="mb-2">{erroDetalhe}</p>

                                    <button
                                        type="button"
                                        className="btn btn-sm dx-btn-secundario"
                                        onClick={() => {
                                            if (selecionadoId !== null) {
                                                carregarDetalhe(selecionadoId);
                                            }
                                        }}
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
                                            className={`dx-status dx-status-${classeStatus(detalhe.status)}`}
                                        >
                                            {nomeStatus(detalhe.status)}
                                        </span>
                                    </div>

                                    <h2 className="dx-detalhe-titulo">
                                        {nomeTipoDivergencia(detalhe.campo)}
                                    </h2>

                                    <div className="dx-nf mb-4">
                                        Comparação #{detalhe.comparacaoId}
                                        {detalhe.numeroItem !== null &&
                                            ` · Item ${detalhe.numeroItem}`}
                                    </div>

                                    <div className="dx-linha dx-linha-erro">
                                        <span>Valor no XML</span>
                                        <strong>{detalhe.valorXml ?? "—"}</strong>
                                    </div>

                                    <div className="dx-linha dx-linha-ok">
                                        <span>Valor no ERP</span>
                                        <strong>{detalhe.valorErp ?? "—"}</strong>
                                    </div>

                                    <div className="dx-linha dx-linha-simples">
                                        <span>Campo comparado</span>
                                        <strong>{detalhe.campo}</strong>
                                    </div>

                                    <div className="dx-linha dx-linha-simples">
                                        <span>Diferença</span>
                                        <strong className="dx-diferenca">
                                            {moeda(detalhe.diferenca)}
                                        </strong>
                                    </div>

                                    <div className="dx-linha dx-linha-simples">
                                        <span>Código do produto</span>
                                        <strong>{detalhe.codigoProduto ?? "—"}</strong>
                                    </div>

                                    <div className="dx-linha dx-linha-simples">
                                        <span>EAN</span>
                                        <strong>{detalhe.ean ?? "—"}</strong>
                                    </div>

                                    <div className="dx-linha dx-linha-simples">
                                        <span>Chave de acesso</span>
                                        <strong className="dx-mono">
                                            {chaveCurta(detalhe.chaveAcesso)}
                                        </strong>
                                    </div>

                                    <div className="dx-linha dx-linha-simples">
                                        <span>Data da detecção</span>
                                        <strong>
                                            {new Date(
                                                detalhe.dataDeteccao
                                            ).toLocaleDateString("pt-BR")}
                                        </strong>
                                    </div>

                                    <div className="dx-linha dx-linha-simples">
                                        <span>Nota fiscal</span>
                                        <strong>
                                            {detalhe.numeroNota} · Série {detalhe.serie}
                                        </strong>
                                    </div>

                                    <div className="dx-linha dx-linha-simples">
                                        <span>Emitente</span>
                                        <strong>
                                            {detalhe.nomeEmitente ?? "—"}
                                        </strong>
                                    </div>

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

                                    {detalhe.historico?.length > 0 && (
                                        <div className="mt-3">
                                            <span className="dx-filtros-label">
                                                Histórico
                                            </span>

                                            {detalhe.historico.map((registro, index) => (
                                                <div
                                                    key={`${registro.dataAlteracao}-${index}`}
                                                    className="mt-2"
                                                >
                                                    <strong>
                                                        {nomeStatus(registro.statusAnterior)}
                                                        {" → "}
                                                        {nomeStatus(registro.statusNovo)}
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
                                            ))}
                                        </div>
                                    )}

                                    <div className="row g-2 mt-3">
                                        {detalhe.status === "Aberta" && (
                                            <div className="col-12">
                                                <button
                                                    type="button"
                                                    className="btn dx-btn-secundario w-100"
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
                                                        className="btn btn-success w-100"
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
                                                        className="btn btn-outline-warning w-100"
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

                                        <div className="col-12">
                                            <button
                                                type="button"
                                                className="btn dx-btn-secundario w-100"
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

                {/* Modal de resolução ou justificativa */}
                {modalAcao && (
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
                                onChange={(e) => {
                                    setObservacao(e.target.value);
                                    setErroAcao("");
                                }}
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
                                    onClick={fecharModalAcao}
                                    disabled={processandoAcao}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="button"
                                    className={`btn ${
                                        modalAcao === "resolver"
                                            ? "btn-success"
                                            : "btn-warning"
                                    }`}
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
