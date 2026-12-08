
import { api } from "@/services/api";

import type {
    DivergenciaApiDto,
    DivergenciaListaApiDto,
    FiltroDivergenciaDto,
    RespostaPaginada,
} from "@/types/divergencias";

type AcaoDivergenciaDto = {
    observacao: string;
};

export const divergenciasService = {
    /**
     * GET /api/divergencias
     * Lista divergências com paginação e filtros.
     */
    listar: async (
        filtros: FiltroDivergenciaDto = {}
    ): Promise<RespostaPaginada<DivergenciaListaApiDto>> => {
        const response = await api.get("divergencias", {
            params: filtros,
        });

        return response.data;
    },

    /**
     * GET /api/divergencias/{id}
     * Busca os detalhes de uma divergência.
     */
    obterPorId: async (
        id: number
    ): Promise<DivergenciaApiDto> => {
        const response = await api.get(`divergencias/${id}`);

        return response.data;
    },

    /**
     * POST /api/divergencias/{id}/revisao
     * Altera o status de Aberta para EmAnalise.
     */
    iniciarRevisao: async (
        id: number
    ): Promise<DivergenciaApiDto> => {
        const response = await api.post(
            `divergencias/${id}/revisao`
        );

        return response.data;
    },

    /**
     * POST /api/divergencias/{id}/resolver
     * Encerra a divergência como Resolvida.
     */
    resolver: async (
        id: number,
        observacao: string
    ): Promise<DivergenciaApiDto> => {
        const body: AcaoDivergenciaDto = {
            observacao,
        };

        const response = await api.post(
            `divergencias/${id}/resolver`,
            body
        );

        return response.data;
    },

    /**
     * POST /api/divergencias/{id}/justificar
     * Encerra a divergência como Justificada.
     */
    justificar: async (
        id: number,
        observacao: string
    ): Promise<DivergenciaApiDto> => {
        const body: AcaoDivergenciaDto = {
            observacao,
        };

        const response = await api.post(
            `divergencias/${id}/justificar`,
            body
        );

        return response.data;
    },
};
