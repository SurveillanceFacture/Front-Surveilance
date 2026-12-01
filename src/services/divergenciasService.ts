
import { api } from "@/services/api";

import type {
    DivergenciaApiDto,
    DivergenciaListaApiDto,
    RespostaPaginada,
} from "@/types/divergencias";
import { error } from "console";

type AcaoDivergenciaDto = {
    observacao: string;
};

export const divergenciasService = {
    // Lista as divergências com paginação.
    listar: async (
        pagina = 1,
        tamanho = 20
    ): Promise<RespostaPaginada<DivergenciaListaApiDto>> => {
        try {
            const response = await api.get("/divergencias", {
                params: {
                    pagina,
                    tamanho,
                },
            });

            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Busca os detalhes de uma divergência específica.
    obterPorId: async (
        id: number
    ): Promise<DivergenciaApiDto> => {
        try {
            const response = await api.get(`/divergencias/${id}`);

            return response.data;
        } catch (error) {
            throw error
        }
    },

    // Altera o status de Aberta para EmAnalise.
    iniciarRevisao: async (id: number): Promise<void> => {
        try {
            await api.post(`/divergencias/${id}/revisao`);
        } catch (error) {
            throw error
        }
    },

    // Marca a divergência como resolvida.
    resolver: async (
        id: number,
        observacao: string
    ): Promise<void> => {
        try {
            const body: AcaoDivergenciaDto = {
                observacao,
            };

            await api.post(`/divergencias/${id}/resolver`, body);
        } catch (error) {
            throw error
        }
    },

    // Marca a divergência como justificada.
    justificar: async (
        id: number,
        observacao: string
    ): Promise<void> => {
        try {
            const body: AcaoDivergenciaDto = {
                observacao,
            };

            await api.post(`/divergencias/${id}/justificar`, body);
        } catch (error) {
            throw error
        }
    },
};
