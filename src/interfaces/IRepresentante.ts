export interface IRepresentante {
    usuarioId: string;
    nomeUsuario: string;
    email: string;
    tipoUsuarioId: number;
    tipoUsuario: string;
    status: boolean;
    dataCriacao: string;
    ultimoAcesso: string | null;
    lojas?: { lojaId: string | number; razaoSocial: string; cnpj: string }[];
}

export interface IRepresentantesResponse {
    itens: IRepresentante[];
    pagina: number;
    tamanho: number;
    total: number;
    totalPaginas: number;
}

export interface IRepresentanteTabela {
    usuarioId: string;
    nome: string;
    email: string;
    empresa: string;
    tipo: string;
    tipoUsuarioId: number;
    ativo: boolean;
}

