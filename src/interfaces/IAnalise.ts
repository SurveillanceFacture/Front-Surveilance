
export interface IDivergenciaAnalise {
    [chave: string]: unknown;
}

export interface IArquivoAnalise {
    arquivo: string;
    situacao: string;
    motivo: string | null;
    comparacaoId: number | null;
    chaveAcesso: string | null;
    numeroNota: string | null;
    lojaRazaoSocial: string | null;
    resumo: string | null;
    totalDivergencias: number;
    divergencias: IDivergenciaAnalise[];
}

export interface IAnaliseResponse {
    totalArquivos: number;
    conformes: number;
    comDivergencias: number;
    recusados: number;
    duplicados: number;
    jaAnalisadas: number;
    eventosRegistrados: number;
    ignorados: number;
    resumido: boolean;
    arquivos: IArquivoAnalise[];
}
