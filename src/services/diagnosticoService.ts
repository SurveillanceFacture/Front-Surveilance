
import type { AplicacaoCorrecaoResponse, AplicarCorrecoesRequest, ConfirmacaoCorrecaoResponse, ConfirmarCorrecoesRequest, Diagnostico, PropostaCorrecaoRequest, PropostaCorrecaoResponse } from "@/interfaces/IDiagnostico";
import { api } from "./api";

export const diagnosticoService = {
    async buscar(comparacaoId: number): Promise<Diagnostico> {
        try {
            const response = await api.get<Diagnostico>(
                `comparacoes/${comparacaoId}/diagnostico`
            );

            return response.data;
        }
        catch (error) {
            throw error;
        }
    },

    async propor(
        dados: PropostaCorrecaoRequest
    ): Promise<PropostaCorrecaoResponse> {
        try {
            const response = await api.post<PropostaCorrecaoResponse>(
                "correcoes/propor",
                dados
            );

            return response.data;
        }
        catch (error) {
            throw error;
        }
    },

    async aplicar(
        dados: AplicarCorrecoesRequest
    ): Promise<AplicacaoCorrecaoResponse> {
        try {
            const response = await api.post<AplicacaoCorrecaoResponse>(
                "correcoes/aplicar",
                dados
            );

            return response.data;
        }
        catch (error) {
            throw error;
        }
    },

    async confirmar(
        dados: ConfirmarCorrecoesRequest
    ): Promise<ConfirmacaoCorrecaoResponse> {
        try {
            const response = await api.post<ConfirmacaoCorrecaoResponse>(
                "correcoes/confirmar",
                dados
            );

            return response.data;
        } catch (error) {
            throw error;
        }
    },
};
