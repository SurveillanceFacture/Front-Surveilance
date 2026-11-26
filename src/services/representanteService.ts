import { api } from "./api";
import type { IRepresentantesResponse } from "@/interfaces/IRepresentante";
import type { RepresentanteRequest, RepresentanteCadastroRequest } from "@/types/representante";

export async function listarRepresentantes(): Promise<IRepresentantesResponse> {
    try {
        const resposta = await api.get("usuarios");
        return resposta.data;
    } catch (error) {
        throw error;
    }
}

export async function cadastrarRepresentante(dados: RepresentanteCadastroRequest) {
    try {
        const resposta = await api.post("usuarios", dados);
        return resposta.data;
    } catch (error) {
        throw error
    }
}

export async function editarRepresentante(id: string, dados: RepresentanteRequest) {
    try {
        const resposta = await api.put(`usuarios/${id}`, dados);
        return resposta.data;
    } catch (error) {
        throw error;
    }
}

export async function inativarRepresentante(id: string) {
    try {
        await api.delete(`usuarios/${id}`);
    } catch (error) {
        throw error;
    }
}

export async function reativarRepresentante(id: string) {
    try {
        await api.post(`usuarios/${id}/reativar`);
    } catch (error) {
        throw error;
    }
}
