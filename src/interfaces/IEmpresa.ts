export interface IUsuarioEmpresa {
    usuarioId: string;
    nome: string;
}

export interface IEmpresa {
    lojaId: string;
    razaoSocial: string;
    cnpj: string;
    status: boolean;
    dataCriacao: string;
    auditor: IUsuarioEmpresa | null;
    gerente: IUsuarioEmpresa | null;
}

export interface IEmpresasResponse {
    itens: IEmpresa[];
    pagina: number;
    tamanho: number;
    total: number;
    totalPaginas: number;
}
