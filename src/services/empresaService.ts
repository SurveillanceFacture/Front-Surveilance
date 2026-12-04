
import { api } from "./api";
import type { IEmpresa, IEmpresasResponse } from "@/interfaces/IEmpresa";
import type { EmpresaRequest } from "@/types/empresa";

export async function listarEmpresas(): Promise<IEmpresasResponse> {
    try {
        const resposta = await api.get<IEmpresasResponse>("lojas");
        return resposta.data;
    }
    catch (error) {
        throw error
    }
}

export async function cadastrarEmpresa(dados: EmpresaRequest) {
    try {
        const resposta = await api.post<IEmpresa>("lojas", dados);
        return resposta.data;
    }
    catch (error) {
        throw error
    }
}

export async function editarEmpresa(id: string, dados: EmpresaRequest) {
    try {
        const resposta = await api.put<IEmpresa>(`lojas/${id}`, dados);
        return resposta.data;
    }
    catch (error) {
        throw error
    }
}

export async function inativarEmpresa(id: string) {
    try {
        await api.delete(`lojas/${id}`);
    }
    catch (error) {
        throw error
    }
}

export async function reativarEmpresa(id: string) {
    try {
        await api.post(`lojas/${id}/reativar`);
    }
    catch (error) {
        throw error
    }
}
