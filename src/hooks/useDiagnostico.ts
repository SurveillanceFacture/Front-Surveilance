
import { useCallback, useRef, useState } from "react";

import { useUser } from "@/contexts/UserContext";
import { diagnosticoService } from "@/services/diagnosticoService";
import { divergenciasService } from "@/services/divergenciasService";

import type {
    Diagnostico,
    PropostaCorrecaoRequest,
    PropostaCorrecaoResponse,
    AplicarCorrecoesRequest,
    AplicacaoCorrecaoResponse,
    ConfirmarCorrecoesRequest,
    ConfirmacaoCorrecaoResponse,
} from "@/interfaces/IDiagnostico";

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
    const [diagnosticos, setDiagnosticos] = useState<Diagnostico[]>([]);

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

    const carregarDiagnosticosDaLoja = useCallback(async () => {
        const requisicao = ++requisicaoAtual.current;

        try {
            iniciarCarregamento();
            setErro(null);
            setDiagnostico(null);
            setDiagnosticos([]);

            // Primeira página de divergências
            const primeiraPagina = await divergenciasService.listar({
                pagina: 1,
                tamanho: 20,
            });

            // Demais páginas
            const paginasRestantes = Array.from(
                {
                    length: Math.max(
                        0,
                        primeiraPagina.totalPaginas - 1
                    ),
                },
                (_, index) => index + 2
            );

            const demaisPaginas = await Promise.all(
                paginasRestantes.map((pagina) =>
                    divergenciasService.listar({
                        pagina,
                        tamanho: 20,
                    })
                )
            );

            const divergencias = [
                ...primeiraPagina.itens,
                ...demaisPaginas.flatMap((pagina) => pagina.itens),
            ];

            // Filtra as divergências da loja selecionada
            const divergenciasDaLoja = lojaSelecionada
                ? divergencias.filter(
                    (item) => item.lojaId === lojaSelecionada.lojaId
                )
                : divergencias;

            // Obtém os IDs únicos das comparações
            const comparacaoIds = Array.from(
                new Set(
                    divergenciasDaLoja
                        .map((item) => item.comparacaoId)
                        .filter(
                            (id) => Number.isInteger(id) && id > 0
                        )
                )
            );

            if (comparacaoIds.length === 0) {
                if (requisicao === requisicaoAtual.current) {
                    setDiagnosticos([]);
                    setDiagnostico(null);
                }

                return [];
            }

            // Busca os diagnósticos de cada comparação
            const resultados = await Promise.allSettled(
                comparacaoIds.map((id) =>
                    diagnosticoService.buscar(id)
                )
            );

            if (requisicao !== requisicaoAtual.current) return [];

            const encontrados = resultados.flatMap((resultado) =>
                resultado.status === "fulfilled"
                    ? [resultado.value]
                    : []
            );

            const falhas = resultados.filter(
                (resultado) => resultado.status === "rejected"
            );

            setDiagnosticos(encontrados);
            setDiagnostico(null);

            if (falhas.length > 0) {
                setErro(
                    encontrados.length > 0
                        ? "Alguns diagnósticos não puderam ser carregados."
                        : "Não foi possível carregar os diagnósticos desta loja."
                );
            }

            return encontrados;
        } catch (error: unknown) {
            if (requisicao !== requisicaoAtual.current) return [];

            setErro(
                obterMensagemErro(
                    error,
                    "Não foi possível carregar os diagnósticos."
                )
            );

            setDiagnosticos([]);
            setDiagnostico(null);

            throw error;
        } finally {
            finalizarCarregamento();
        }
    }, [
        lojaSelecionada?.lojaId,
        iniciarCarregamento,
        finalizarCarregamento,
    ]);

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
        setProposta(null);
        setAplicacao(null);
        setConfirmacao(null);
        setErro(null);
    }, []);

    return {
        diagnostico,
        diagnosticos,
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
