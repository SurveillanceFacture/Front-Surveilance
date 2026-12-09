
import { useCallback, useRef, useState } from "react";

import { useUser } from "@/contexts/UserContext";
import { diagnosticoService } from "@/services/diagnosticoService";
import { divergenciasService } from "@/services/divergenciasService";

import type { StatusDivergencia } from "@/types/diagnostico";

import type {
    Diagnostico,
    PropostaCorrecaoRequest,
    PropostaCorrecaoResponse,
    AplicarCorrecoesRequest,
    AplicacaoCorrecaoResponse,
    ConfirmarCorrecoesRequest,
    ConfirmacaoCorrecaoResponse,
} from "@/interfaces/IDiagnostico";

// Quantos diagnósticos são carregados (e exibidos) por página.
export const DIAGNOSTICOS_POR_PAGINA = 10;

// Só divergências ainda em aberto geram diagnóstico na lista.
// Resolvida e Justificada ficam de fora.
const STATUS_PENDENTES: StatusDivergencia[] = [
    "Aberta",
    "EmAnalise",
    "CorrecaoGerada",
];

function obterMensagemErro(error: unknown, fallback: string): string {
    const erro = error as {
        response?: {
            data?: {
                message?: string;
                detail?: string;
            };
        };
    };

    return (
        erro.response?.data?.message ||
        erro.response?.data?.detail ||
        fallback
    );
}

export function useDiagnostico() {
    const { lojaSelecionada } = useUser();

    const [diagnostico, setDiagnostico] = useState<Diagnostico | null>(null);
    // Diagnósticos da página atual da lista.
    const [diagnosticos, setDiagnosticos] = useState<Diagnostico[]>([]);

    // Todas as comparações pendentes da loja (só os IDs, ordem de exibição).
    const [comparacaoIds, setComparacaoIds] = useState<number[]>([]);
    const [paginaDiagnosticos, setPaginaDiagnosticos] = useState(1);

    // Evita rebuscar ao voltar para uma página já visitada.
    const cacheDiagnosticos = useRef(new Map<number, Diagnostico>());

    const [proposta, setProposta] =
        useState<PropostaCorrecaoResponse | null>(null);

    const [aplicacao, setAplicacao] =
        useState<AplicacaoCorrecaoResponse | null>(null);

    const [confirmacao, setConfirmacao] =
        useState<ConfirmacaoCorrecaoResponse | null>(null);

    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState<string | null>(null);

    const requisicaoAtual = useRef(0);
    const operacoesAtivas = useRef(0);

    const iniciarCarregamento = useCallback(() => {
        operacoesAtivas.current += 1;
        setCarregando(true);
    }, []);

    const finalizarCarregamento = useCallback(() => {
        operacoesAtivas.current = Math.max(0, operacoesAtivas.current - 1);
        setCarregando(operacoesAtivas.current > 0);
    }, []);

    const buscarDiagnostico = useCallback(
        async (comparacaoId: number) => {
            const requisicao = ++requisicaoAtual.current;

            try {
                iniciarCarregamento();
                setErro(null);

                const dados = await diagnosticoService.buscar(comparacaoId);

                if (requisicao !== requisicaoAtual.current) return dados;

                setDiagnostico(dados);
                setDiagnosticos([dados]);

                return dados;
            } catch (error: unknown) {
                if (requisicao !== requisicaoAtual.current) throw error;

                setErro(
                    obterMensagemErro(
                        error,
                        "Não foi possível carregar o diagnóstico."
                    )
                );

                throw error;
            } finally {
                finalizarCarregamento();
            }
        },
        [iniciarCarregamento, finalizarCarregamento]
    );

    // Busca (ou lê do cache) os diagnósticos de uma página da lista.
    const carregarPaginaDiagnosticos = useCallback(
        async (ids: number[], pagina: number, requisicao: number) => {
            const inicio = (pagina - 1) * DIAGNOSTICOS_POR_PAGINA;
            const idsDaPagina = ids.slice(
                inicio,
                inicio + DIAGNOSTICOS_POR_PAGINA
            );

            const faltantes = idsDaPagina.filter(
                (id) => !cacheDiagnosticos.current.has(id)
            );

            const resultados = await Promise.allSettled(
                faltantes.map((id) => diagnosticoService.buscar(id))
            );

            if (requisicao !== requisicaoAtual.current) return;

            let falhas = 0;

            resultados.forEach((resultado, indice) => {
                if (resultado.status === "fulfilled") {
                    cacheDiagnosticos.current.set(
                        faltantes[indice],
                        resultado.value
                    );
                } else {
                    falhas += 1;
                }
            });

            const itens = idsDaPagina.flatMap((id) => {
                const item = cacheDiagnosticos.current.get(id);
                return item ? [item] : [];
            });

            setDiagnosticos(itens);
            setPaginaDiagnosticos(pagina);

            if (falhas > 0) {
                setErro(
                    itens.length > 0
                        ? "Alguns diagnósticos não puderam ser carregados."
                        : "Não foi possível carregar os diagnósticos desta loja."
                );
            }
        },
        []
    );

    const carregarDiagnosticosDaLoja = useCallback(async () => {
        const requisicao = ++requisicaoAtual.current;

        try {
            iniciarCarregamento();
            setErro(null);
            setDiagnostico(null);
            setDiagnosticos([]);
            setComparacaoIds([]);
            setPaginaDiagnosticos(1);
            cacheDiagnosticos.current.clear();

            // O back filtra pela loja e pagina (máx. 100 por página).
            const filtroLoja = lojaSelecionada
                ? { lojaId: lojaSelecionada.lojaId }
                : {};

            // Lista as divergências de um status (todas as páginas).
            const listarPorStatus = async (status: StatusDivergencia) => {
                const primeiraPagina = await divergenciasService.listar({
                    ...filtroLoja,
                    status,
                    pagina: 1,
                    tamanho: 100,
                });

                const demaisPaginas = await Promise.all(
                    Array.from(
                        {
                            length: Math.max(
                                0,
                                primeiraPagina.totalPaginas - 1
                            ),
                        },
                        (_, index) =>
                            divergenciasService.listar({
                                ...filtroLoja,
                                status,
                                pagina: index + 2,
                                tamanho: 100,
                            })
                    )
                );

                return [
                    ...primeiraPagina.itens,
                    ...demaisPaginas.flatMap((pagina) => pagina.itens),
                ];
            };

            const divergenciasPendentes = (
                await Promise.all(STATUS_PENDENTES.map(listarPorStatus))
            ).flat();

            if (requisicao !== requisicaoAtual.current) return [];

            // Uma entrada por comparação, com a detecção mais recente.
            const ultimaDeteccao = new Map<number, number>();

            for (const item of divergenciasPendentes) {
                if (!Number.isInteger(item.comparacaoId) || item.comparacaoId <= 0) {
                    continue;
                }

                const data = new Date(item.dataDeteccao).getTime() || 0;

                ultimaDeteccao.set(
                    item.comparacaoId,
                    Math.max(ultimaDeteccao.get(item.comparacaoId) ?? 0, data)
                );
            }

            // Mais recentes primeiro.
            const ids = Array.from(ultimaDeteccao.entries())
                .sort((a, b) => b[1] - a[1])
                .map(([id]) => id);

            setComparacaoIds(ids);

            if (ids.length === 0) {
                setDiagnosticos([]);
                setDiagnostico(null);
                return [];
            }

            // Só a primeira página é buscada agora; o resto sob demanda.
            await carregarPaginaDiagnosticos(ids, 1, requisicao);

            return [];
        } catch (error: unknown) {
            if (requisicao !== requisicaoAtual.current) return [];

            setErro(
                obterMensagemErro(
                    error,
                    "Não foi possível carregar os diagnósticos."
                )
            );

            setDiagnosticos([]);
            setComparacaoIds([]);
            setDiagnostico(null);

            throw error;
        } finally {
            finalizarCarregamento();
        }
    }, [
        lojaSelecionada?.lojaId,
        iniciarCarregamento,
        finalizarCarregamento,
        carregarPaginaDiagnosticos,
    ]);

    const irParaPaginaDiagnosticos = useCallback(
        async (pagina: number) => {
            const totalPaginas = Math.max(
                1,
                Math.ceil(comparacaoIds.length / DIAGNOSTICOS_POR_PAGINA)
            );

            const alvo = Math.min(Math.max(1, pagina), totalPaginas);
            const requisicao = ++requisicaoAtual.current;

            try {
                iniciarCarregamento();
                setErro(null);

                await carregarPaginaDiagnosticos(comparacaoIds, alvo, requisicao);
            } finally {
                finalizarCarregamento();
            }
        },
        [
            comparacaoIds,
            iniciarCarregamento,
            finalizarCarregamento,
            carregarPaginaDiagnosticos,
        ]
    );

    const proporCorrecoes = useCallback(
        async (dados: PropostaCorrecaoRequest) => {
            try {
                iniciarCarregamento();
                setErro(null);
                setProposta(null);

                const resposta = await diagnosticoService.propor(dados);

                setProposta(resposta);

                return resposta;
            } catch (error: unknown) {
                setErro(
                    obterMensagemErro(
                        error,
                        "Não foi possível gerar a proposta de correção."
                    )
                );

                throw error;
            } finally {
                finalizarCarregamento();
            }
        },
        [iniciarCarregamento, finalizarCarregamento]
    );

    const aplicarCorrecoes = useCallback(
        async (dados: AplicarCorrecoesRequest) => {
            try {
                iniciarCarregamento();
                setErro(null);
                setAplicacao(null);

                const resposta = await diagnosticoService.aplicar(dados);

                setAplicacao(resposta);

                return resposta;
            } catch (error: unknown) {
                setErro(
                    obterMensagemErro(
                        error,
                        "Não foi possível aplicar as correções."
                    )
                );

                throw error;
            } finally {
                finalizarCarregamento();
            }
        },
        [iniciarCarregamento, finalizarCarregamento]
    );

    const confirmarCorrecoes = useCallback(
        async (dados: ConfirmarCorrecoesRequest) => {
            const requisicao = ++requisicaoAtual.current;

            try {
                iniciarCarregamento();
                setErro(null);

                const resposta = await diagnosticoService.confirmar(dados);

                if (requisicao !== requisicaoAtual.current) return resposta;

                setConfirmacao(resposta);

                // Atualiza o diagnóstico após a confirmação
                const atualizado = await diagnosticoService.buscar(
                    dados.comparacaoId
                );

                cacheDiagnosticos.current.set(
                    dados.comparacaoId,
                    atualizado
                );

                if (requisicao === requisicaoAtual.current) {
                    setDiagnostico(atualizado);
                    setDiagnosticos((anteriores) => {
                        const existe = anteriores.some(
                            (item) =>
                                item.comparacaoId === dados.comparacaoId
                        );

                        return existe
                            ? anteriores.map((item) =>
                                item.comparacaoId === dados.comparacaoId
                                    ? atualizado
                                    : item
                            )
                            : [...anteriores, atualizado];
                    });
                }

                return resposta;
            } catch (error: unknown) {
                if (requisicao !== requisicaoAtual.current) throw error;

                setErro(
                    obterMensagemErro(
                        error,
                        "Não foi possível confirmar as correções."
                    )
                );

                throw error;
            } finally {
                finalizarCarregamento();
            }
        },
        [iniciarCarregamento, finalizarCarregamento]
    );

    const limparDiagnostico = useCallback(() => {
        requisicaoAtual.current += 1;

        setDiagnostico(null);
        setDiagnosticos([]);
        setComparacaoIds([]);
        setPaginaDiagnosticos(1);
        cacheDiagnosticos.current.clear();
        setProposta(null);
        setAplicacao(null);
        setConfirmacao(null);
        setErro(null);
    }, []);

    return {
        diagnostico,
        diagnosticos,
        totalDiagnosticos: comparacaoIds.length,
        paginaDiagnosticos,
        totalPaginasDiagnosticos: Math.max(
            1,
            Math.ceil(comparacaoIds.length / DIAGNOSTICOS_POR_PAGINA)
        ),
        irParaPaginaDiagnosticos,
        proposta,
        aplicacao,
        confirmacao,
        carregando,
        erro,
        buscarDiagnostico,
        carregarDiagnosticosDaLoja,
        proporCorrecoes,
        aplicarCorrecoes,
        confirmarCorrecoes,
        limparDiagnostico,
    };
}
