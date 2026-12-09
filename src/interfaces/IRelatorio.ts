// Contratos de GET /api/resumo-periodo, /api/fechamento, /api/estoque e /api/ranking.

export interface IResumoPeriodo {
    texto: string;
    geradoPorIa: boolean;
}

export interface ILinhaFechamento {
    lojaId: string | null;
    loja: string;
    competencia: string;
    tipo: string;
    xmlBruto: number;
    copias: number;
    canceladas: number;
    naoAutorizadas: number;
    xmlLiquido: number;
    semLancamento: number;
    lancadasEmOutroMes: number;
    diferencaDeValor: number;
    erpEsperado: number;
    erpBruto: number;
    lancamentosDuplicados: number;
    lancamentosSemNota: number;
    canceladasLancadas: number;
    naoAutorizadasLancadas: number;
    erpLiquido: number;
    naoExplicado: number;
}

export interface IResultadoFechamento {
    linhas: ILinhaFechamento[];
    totaisPorTipo: ILinhaFechamento[];
    lancamentosSemNota: unknown[];
    notasSemLancamento: unknown[];
    lancadasEmOutroMes: unknown[];
    maiorNaoExplicado: number;
}

export interface IResumoLojaEstoque {
    lojaId: string;
    loja: string;
    produtos: number;
    comDiferenca: number;
    valorEmModulo: number;
    negativosNoErp: number;
    negativosPelasNotas: number;
}

export interface IResumoCausaEstoque {
    causa: string;
    ocorrencias: number;
    unidadesLiquidas: number;
    valorEmModulo: number;
}

export interface IResultadoEstoque {
    ate: string;
    porLoja: IResumoLojaEstoque[];
    porCausa: IResumoCausaEstoque[];
    itensSemProduto: number;
    itensSemConversaoDeUnidade: number;
    maiorNaoExplicado: number;
}

export interface IItemRanking {
    chave: string;
    rotulo: string;
    ocorrencias: number;
    valorEmPerda: number;
    valorEmExposicao: number;
    tipoDeMaiorValor: string;
}

export interface IResultadoRanking {
    porLoja: IItemRanking[];
    porMes: IItemRanking[];
    porFornecedor: IItemRanking[];
    porTipo: IItemRanking[];
    totalOcorrencias: number;
    totalEmPerda: number;
    totalEmExposicao: number;
}
