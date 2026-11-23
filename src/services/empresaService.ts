import { api } from "./api";

export interface UsuarioEmpresa {
    usuarioId: string;
    nome: string;
}

export interface Empresa {
    lojaId: string;
    razaoSocial: string;
    cnpj: string;
    status: boolean;
    dataCriacao: string;
    auditor: UsuarioEmpresa;
    gerente: UsuarioEmpresa;
}

export interface EmpresasResponse {
    itens: Empresa[];
    pagina: number;
    tamanho: number;
    total: number;
    totalPaginas: number;
}

export async function listarEmpresas(): Promise<EmpresasResponse> {
    const resposta = await api.get<EmpresasResponse>("lojas");

    return resposta.data;
}