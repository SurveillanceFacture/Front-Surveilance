
import { api } from "@/services/api";

import type {
    DivergenciaApiDto,
    DivergenciaListaApiDto,
    RespostaPaginada,
} from "@/types/divergencias";

type AcaoDivergenciaDto = {
    observacao: string;
};

export const divergenciasService = {
    // Lista as divergências com paginação.
    listar: async (
        pagina = 1,
        tamanho = 20
    ): Promise<RespostaPaginada<DivergenciaListaApiDto>> => {
        const response = await api.get("/divergencias", {
            params: {
                pagina,
                tamanho,
            },
        });

        return response.data;
    },

    // Busca os detalhes de uma divergência específica.
    obterPorId: async (
        id: number
    ): Promise<DivergenciaApiDto> => {
        const response = await api.get(`/divergencias/${id}`);

        return response.data;
    },

    // Altera o status de Aberta para EmAnalise.
    iniciarRevisao: async (id: number): Promise<void> => {
        await api.post(`/divergencias/${id}/revisao`);
    },

    // Marca a divergência como resolvida.
    resolver: async (
        id: number,
        observacao: string
    ): Promise<void> => {
        const body: AcaoDivergenciaDto = {
            observacao,
        };

        await api.post(`/divergencias/${id}/resolver`, body);
    },

    // Marca a divergência como justificada.
    justificar: async (
        id: number,
        observacao: string
    ): Promise<void> => {
        const body: AcaoDivergenciaDto = {
            observacao,
        };

        await api.post(`/divergencias/${id}/justificar`, body);
    },
};
