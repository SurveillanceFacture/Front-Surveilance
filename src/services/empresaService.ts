
import { api } from "./api";
import type { IEmpresa, IEmpresasResponse} from "@/interfaces/IEmpresa";
import type { EmpresaRequest } from "@/types/empresa"

export async function listarEmpresas(): Promise<IEmpresasResponse> {
    const resposta = await api.get<IEmpresasResponse>("lojas");
    return resposta.data;
}

export async function cadastrarEmpresa(dados: EmpresaRequest) {
    const resposta = await api.post<IEmpresa>("lojas", dados);
    return resposta.data;
}

export async function editarEmpresa(
    id: string,
    dados: EmpresaRequest
) {
    const resposta = await api.put<IEmpresa>(`lojas/${id}`, dados);
    return resposta.data;
}

export async function inativarEmpresa(id: string) {
    await api.delete(`lojas/${id}`);
}

export async function reativarEmpresa(id: string) {
    await api.post(`lojas/${id}/reativar`);
}
