
import { api } from "./api";

import type {
    IRepresentantesResponse
} from "@/interfaces/IRepresentante";

import type {
    RepresentanteRequest,
    RepresentanteCadastroRequest
} from "@/types/representante";

export async function listarRepresentantes(): Promise<IRepresentantesResponse> {
    const resposta = await api.get("usuarios");
    return resposta.data;
}

export async function cadastrarRepresentante(
    dados: RepresentanteCadastroRequest
) {
    const resposta = await api.post("usuarios", dados);
    return resposta.data;
}

export async function editarRepresentante(
    id: string,
    dados: RepresentanteRequest
) {
    const resposta = await api.put(`usuarios/${id}`, dados);
    return resposta.data;
}

export async function inativarRepresentante(id: string) {
    await api.delete(`usuarios/${id}`);
}

export async function reativarRepresentante(id: string) {
    await api.post(`usuarios/${id}/reativar`);
}
