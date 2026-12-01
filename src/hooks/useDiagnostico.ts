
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

    // Impede que uma requisição antiga sobrescreva a mais recente.
    const requisicaoAtual = useRef(0);

    // Busca um diagnóstico específico pelo ID da comparação.
    const buscarDiagnostico = useCallback(async (comparacaoId: number) => {
        const requisicao = ++requisicaoAtual.current;

        try {
            setCarregando(true);
            setErro(null);

            const dados = await diagnosticoService.buscar(comparacaoId);

            if (requisicao !== requisicaoAtual.current) {
                return dados;
            }

            setDiagnostico(dados);
            setDiagnosticos([dados]);

            return dados;
        } catch (error: any) {
            if (requisicao !== requisicaoAtual.current) {
                throw error;
            }

            const mensagem =
                error.response?.data?.message ||
                error.response?.data?.detail ||
                "Não foi possível carregar o diagnóstico.";

            setErro(mensagem);
            throw error;
        } finally {
            if (requisicao === requisicaoAtual.current) {
                setCarregando(false);
            }
        }
    }, []);

    // Busca todos os diagnósticos relacionados à loja selecionada.
    const carregarDiagnosticosDaLoja = useCallback(async () => {
        const requisicao = ++requisicaoAtual.current;

        try {
            setCarregando(true);
            setErro(null);

            setDiagnostico(null);
            setDiagnosticos([]);

            // Primeira página de divergências.
            const primeiraPagina = await divergenciasService.listar(1, 20);

            // Busca as páginas restantes, caso existam.
            const paginasRestantes = Array.from(
                { length: Math.max(0, primeiraPagina.totalPaginas - 1) },
                (_, index) => index + 2
            );

            const demaisPaginas = await Promise.all(
                paginasRestantes.map((pagina) =>
                    divergenciasService.listar(pagina, 20)
                )
            );

            const divergencias = [
                ...primeiraPagina.itens,
                ...demaisPaginas.flatMap((pagina) => pagina.itens),
            ];

            // Verifica se a loja selecionada possui divergências.
            const divergenciasDaLoja = lojaSelecionada
                ? divergencias.filter(
                    (item) => item.lojaId === lojaSelecionada.lojaId
                )
                : divergencias;

            // Evita consultar várias vezes a mesma comparação.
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

            // Busca o diagnóstico de cada comparação encontrada.
            const resultados = await Promise.allSettled(
                comparacaoIds.map((id) => diagnosticoService.buscar(id))
            );

            if (requisicao !== requisicaoAtual.current) {
                return [];
            }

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
        } catch (error: any) {
            if (requisicao !== requisicaoAtual.current) {
                return [];
            }

            const mensagem =
                error.response?.data?.message ||
                error.response?.data?.detail ||
                "Não foi possível carregar os diagnósticos.";

            setErro(mensagem);
            setDiagnosticos([]);
            setDiagnostico(null);

            throw error;
        } finally {
            if (requisicao === requisicaoAtual.current) {
                setCarregando(false);
            }
        }
    }, [lojaSelecionada?.lojaId]);

    const proporCorrecoes = useCallback(
        async (dados: PropostaCorrecaoRequest) => {
            try {
                setCarregando(true);
                setErro(null);

                const resposta = await diagnosticoService.propor(dados);

                setProposta(resposta);

                return resposta;
            } catch (error: any) {
                const mensagem =
                    error.response?.data?.message ||
                    error.response?.data?.detail ||
                    "Não foi possível gerar as propostas de correção.";

                setErro(mensagem);
                throw error;
            } finally {
                setCarregando(false);
            }
        },
        []
    );

    const aplicarCorrecoes = useCallback(
        async (dados: AplicarCorrecoesRequest) => {
            try {
                setCarregando(true);
                setErro(null);

                const resposta = await diagnosticoService.aplicar(dados);

                setAplicacao(resposta);

                return resposta;
            } catch (error: any) {
                const mensagem =
                    error.response?.data?.message ||
                    error.response?.data?.detail ||
                    "Não foi possível aplicar as correções.";

                setErro(mensagem);
                throw error;
            } finally {
                setCarregando(false);
            }
        },
        []
    );

    const confirmarCorrecoes = useCallback(
        async (dados: ConfirmarCorrecoesRequest) => {
            try {
                setCarregando(true);
                setErro(null);

                const resposta = await diagnosticoService.confirmar(dados);

                setConfirmacao(resposta);

                // Atualiza o diagnóstico após a confirmação.
                await buscarDiagnostico(dados.comparacaoId);

                return resposta;
            } catch (error: any) {
                const mensagem =
                    error.response?.data?.message ||
                    error.response?.data?.detail ||
                    "Não foi possível confirmar as correções.";

                setErro(mensagem);
                throw error;
            } finally {
                setCarregando(false);
            }
        },
        [buscarDiagnostico]
    );

    const limparDiagnostico = useCallback(() => {
        requisicaoAtual.current++;

        setDiagnostico(null);
        setDiagnosticos([]);
        setProposta(null);
        setAplicacao(null);
        setConfirmacao(null);
        setErro(null);
        setCarregando(false);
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
