
"use client";

import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import { useUser } from "@/contexts/UserContext";
import { divergenciasService } from "@/services/divergenciasService";

import type {
    DivergenciaApiDto,
    DivergenciaListaApiDto,
    GravidadeDivergencia,
    StatusDivergencia,
} from "@/types/divergencias";

const POR_PAGINA = 6;

const ORDEM_GRAVIDADE: Record<string, number> = {
    Critica: 1,
    Alta: 2,
    Media: 3,
    Baixa: 4,
};

export type ModalAcao = "resolver" | "justificar" | null;

export const opcoesGravidade: Array<
    "Todas" | GravidadeDivergencia
> = ["Todas", "Critica", "Alta", "Media", "Baixa"];

export const opcoesStatus: Array<
    "Todos" | StatusDivergencia
> = ["Todos", "Aberta", "EmAnalise", "Resolvida", "Justificada"];

// Formata valores monetários.
export const moeda = (valor: number | null | undefined) => {
    if (valor == null) return "—";

    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
    });
};

const converterNumero = (valor: string | null): number | null => {
    if (valor == null || valor.trim() === "") return null;

    const normalizado = valor.includes(",")
        ? valor.replace(/\./g, "").replace(",", ".")
        : valor;

    const numero = Number(normalizado);

    return Number.isFinite(numero) ? numero : null;
};

export const formatarValorCampo = (
    campo: string,
    valor: string | null
): string => {
    if (valor == null || valor.trim() === "") return "—";

    const normalizado = campo
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();

    if (
        normalizado.includes("valor unitario") ||
        normalizado.includes("valor total")
    ) {
        const numero = converterNumero(valor);
        return numero === null ? valor : moeda(numero);
    }

    if (normalizado.includes("quantidade")) {
        const numero = converterNumero(valor);

        return numero === null
            ? valor
            : numero.toLocaleString("pt-BR");
    }

    return valor;
};

export const formatarDiferenca = (
    campo: string,
    valorXml: string | null,
    valorErp: string | null
): string => {
    const xml = formatarValorCampo(campo, valorXml);
    const erp = formatarValorCampo(campo, valorErp);

    if (xml === "—" && erp === "—") {
        return "Sem valores disponíveis";
    }

    return `${xml} → ${erp}`;
};

// Encurta a chave de acesso para exibição.
export const chaveCurta = (chave: string) =>
    `${chave.slice(0, 4)}...${chave.slice(-4)}`;

// Retorna o nome de exibição da gravidade.
export const nomeGravidade = (
    gravidade: GravidadeDivergencia
) => {
    const nomes: Record<GravidadeDivergencia, string> = {
        Baixa: "Baixa",
        Media: "Média",
        Alta: "Alta",
        Critica: "Crítica",
    };

    return nomes[gravidade];
};

// Retorna a classe CSS da gravidade.
export const classeGravidade = (
    gravidade: GravidadeDivergencia
) => {
    const classes: Record<GravidadeDivergencia, string> = {
        Baixa: "baixa",
        Media: "media",
        Alta: "alta",
        Critica: "critica",
    };

    return classes[gravidade];
};

// Retorna o nome de exibição do status.
export const nomeStatus = (status: StatusDivergencia) => {
    const nomes: Record<StatusDivergencia, string> = {
        Aberta: "Aberta",
        EmAnalise: "Em análise",
        Resolvida: "Resolvida",
        Justificada: "Justificada",
    };

    return nomes[status];
};

// Retorna a classe CSS do status.
export function classeStatus(status: string) {
    const classes: Record<string, string> = {
        Aberta: "aberta",
        EmAnalise: "em-analise",
        Resolvida: "resolvida",
        Justificada: "resolvida",
    };

    return classes[status] || "";
}

// Classifica o tipo de divergência pelo campo comparado.
export const nomeTipoDivergencia = (tipo: string): string => {
    const nomes: Record<string, string> = {
        Preco: "Divergência de preço",
        ValorTotal: "Divergência de valor total",
        Quantidade: "Divergência de quantidade",
        Fiscal: "Divergência fiscal",
        Cadastro: "Divergência cadastral",
    };

    return nomes[tipo] ?? "Divergência de dados";
};

// Monta a numeração compacta da paginação.
export const montarPaginas = (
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

export function useDivergencias() {
    const { lojaSelecionada, carregandoLojas } = useUser();

    // Dados recebidos da API.
    const [dados, setDados] = useState<DivergenciaListaApiDto[]>([]);
    const [detalhe, setDetalhe] =
        useState<DivergenciaApiDto | null>(null);

    // Estados de carregamento.
    const [carregando, setCarregando] = useState(true);
    const [carregandoDetalhe, setCarregandoDetalhe] = useState(false);
    const [processandoAcao, setProcessandoAcao] = useState(false);

    // Estados de erro.
    const [erro, setErro] = useState("");
    const [erroDetalhe, setErroDetalhe] = useState("");
    const [erroAcao, setErroAcao] = useState("");

    // Filtros.
    const [busca, setBusca] = useState("");
    const [gravidade, setGravidade] =
        useState<"Todas" | GravidadeDivergencia>("Todas");
    const [status, setStatus] =
        useState<"Todos" | StatusDivergencia>("Todos");
    const [filtrosAbertos, setFiltrosAbertos] = useState(false);

    // Paginação e seleção.
    const [pagina, setPagina] = useState(1);
    const [totalRegistros, setTotalRegistros] = useState(0);
    const [totalPaginasApi, setTotalPaginasApi] = useState(1);

    const [selecionadoId, setSelecionadoId] =
        useState<number | null>(null);

    // Identifica a requisição mais recente para evitar respostas antigas.
    const requisicaoAtual = useRef(0);

    // Cópia da chave.
    const [copiado, setCopiado] = useState(false);

    // Modal de resolução e justificativa.
    const [modalAcao, setModalAcao] = useState<ModalAcao>(null);
    const [observacao, setObservacao] = useState("");

    // Permite atualizar os detalhes depois de uma ação.
    const [versaoDetalhe, setVersaoDetalhe] = useState(0);

    const filtrosAtivos =
        busca.trim() !== "" ||
        gravidade !== "Todas" ||
        status !== "Todos";

    const lojaId = lojaSelecionada?.lojaId;

    // Busca a listagem paginada e filtrada na API.
    const carregarDivergencias = useCallback(async () => {
        if (carregandoLojas) return;

        const idRequisicao = ++requisicaoAtual.current;

        try {
            setCarregando(true);
            setErro("");

            const resposta = await divergenciasService.listar({
                pagina,
                tamanho: POR_PAGINA,
                busca: busca.trim() || undefined,
                gravidade:
                    gravidade === "Todas" ? undefined : gravidade,
                status:
                    status === "Todos" ? undefined : status,
                lojaId: lojaId || undefined,
            });

            // Ignora respostas de requisições anteriores.
            if (idRequisicao !== requisicaoAtual.current) return;

            const paginas = Math.max(1, resposta.totalPaginas || 1);

            // Se a página atual deixou de existir, volta para a última válida.
            if (pagina > paginas) {
                setPagina(paginas);
                return;
            }

            setDados(resposta.itens ?? []);
            setTotalRegistros(resposta.total ?? 0);
            setTotalPaginasApi(paginas);
        } catch (error) {
            if (idRequisicao !== requisicaoAtual.current) return;

            console.error("Erro ao carregar divergências:", error);

            setErro("Não foi possível carregar as divergências.");
            setDados([]);
            setTotalRegistros(0);
            setTotalPaginasApi(1);
        } finally {
            if (idRequisicao === requisicaoAtual.current) {
                setCarregando(false);
            }
        }
    }, [
        carregandoLojas,
        pagina,
        busca,
        gravidade,
        status,
        lojaId,
    ]);

    useEffect(() => {
        carregarDivergencias();

        return () => {
            requisicaoAtual.current++;
        };
    }, [carregarDivergencias]);

    // A API já filtra pela loja selecionada.
    const dadosDaLoja = useMemo(() => {
        return dados;
    }, [dados]);

    // Mantém uma divergência selecionada na página atual.
    useEffect(() => {
        const primeiroId =
            dadosDaLoja[0]?.divergenciaId ?? null;

        setSelecionadoId((atual) => {
            if (
                atual !== null &&
                dadosDaLoja.some(
                    (item) => item.divergenciaId === atual
                )
            ) {
                return atual;
            }

            return primeiroId;
        });
    }, [dadosDaLoja]);

    // Busca os detalhes da divergência selecionada.
    useEffect(() => {
        if (selecionadoId === null) {
            setDetalhe(null);
            setErroDetalhe("");
            setCarregandoDetalhe(false);
            return;
        }

        let cancelado = false;

        const buscarDetalhe = async () => {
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
                    setDetalhe(null);
                }
            } finally {
                if (!cancelado) {
                    setCarregandoDetalhe(false);
                }
            }
        };

        buscarDetalhe();

        return () => {
            cancelado = true;
        };
    }, [selecionadoId, versaoDetalhe]);

    // Ordena os registros recebidos da API por gravidade.
    const filtrados = useMemo(() => {
        return [...dadosDaLoja].sort(
            (a, b) =>
                (ORDEM_GRAVIDADE[a.gravidade] ?? 99) -
                (ORDEM_GRAVIDADE[b.gravidade] ?? 99)
        );
    }, [dadosDaLoja]);

    // A paginação é controlada pelo backend.
    const totalPaginas = totalPaginasApi;
    const paginaAtual = Math.min(pagina, totalPaginas);
    const visiveis = filtrados;

    // Registro selecionado na página atual.
    const selecionado = useMemo(
        () =>
            dadosDaLoja.find(
                (item) => item.divergenciaId === selecionadoId
            ) ?? null,
        [dadosDaLoja, selecionadoId]
    );

    // Indicadores do topo.
    // O total é global; os demais indicadores são da página atual.
    const resumo = useMemo(
        () => [
            {
                rotulo: "Total",
                valor: totalRegistros,
                classe: "total",
            },
            {
                rotulo: "Críticas na página",
                valor: dadosDaLoja.filter(
                    (d) => d.gravidade === "Critica"
                ).length,
                classe: "critica",
            },
            {
                rotulo: "Altas na página",
                valor: dadosDaLoja.filter(
                    (d) => d.gravidade === "Alta"
                ).length,
                classe: "alta",
            },
            {
                rotulo: "Abertas na página",
                valor: dadosDaLoja.filter(
                    (d) => d.status === "Aberta"
                ).length,
                classe: "revisao",
            },
        ],
        [totalRegistros, dadosDaLoja]
    );

    // Altera os filtros e retorna para a primeira página.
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

            const id = selecionado.divergenciaId;

            await divergenciasService.iniciarRevisao(id);

            await carregarDivergencias();
            setVersaoDetalhe((atual) => atual + 1);
        } catch (error) {
            console.error("Erro ao iniciar análise:", error);
            setErro("Não foi possível iniciar a análise.");
        } finally {
            setProcessandoAcao(false);
        }
    };

    // Abre o modal de resolver ou justificar.
    const abrirModalAcao = (
        acao: Exclude<ModalAcao, null>
    ) => {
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
            setErroAcao(
                "Informe uma observação antes de continuar."
            );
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

            await carregarDivergencias();
            setVersaoDetalhe((atual) => atual + 1);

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
            await navigator.clipboard.writeText(
                detalhe.chaveAcesso
            );

            setCopiado(true);
            window.setTimeout(() => setCopiado(false), 1800);
        } catch (error) {
            console.error("Erro ao copiar chave:", error);
            setCopiado(false);
        }
    };

    return {
        lojaSelecionada,
        carregandoLojas,

        dados,
        dadosDaLoja,
        detalhe,
        selecionado,

        carregando,
        carregandoDetalhe,
        processandoAcao,

        erro,
        erroDetalhe,
        erroAcao,

        busca,
        gravidade,
        status,
        filtrosAbertos,
        filtrosAtivos,

        opcoesGravidade,
        opcoesStatus,

        pagina,
        paginaAtual,
        totalPaginas,
        totalRegistros,

        visiveis,
        filtrados,

        selecionadoId,
        resumo,

        modalAcao,
        observacao,
        copiado,

        setPagina,
        setSelecionadoId,
        setFiltrosAbertos,
        setObservacao,

        carregarDivergencias,

        alterarBusca,
        alterarGravidade,
        alterarStatus,
        limparFiltros,

        iniciarAnalise,
        abrirModalAcao,
        fecharModalAcao,
        executarAcao,
        copiarChave,

        recarregarDetalhe: () =>
            setVersaoDetalhe((atual) => atual + 1),
    };
}
