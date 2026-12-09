
export type GravidadeDivergencia =
    | "Baixa"
    | "Media"
    | "Alta"
    | "Critica";

export type StatusDivergencia =
    | "Aberta"
    | "EmAnalise"
    | "Resolvida"
    | "Justificada"
    | "CorrecaoGerada";

export type HistoricoDivergenciaDto = {
    statusAnterior: StatusDivergencia;
    statusNovo: StatusDivergencia;
    usuario: string;
    observacao: string | null;
    dataAlteracao: string;
};

/**
 * Contrato retornado pelo GET /api/divergencias.
 * Representa somente os campos disponíveis na listagem.
 */
export type DivergenciaListaApiDto = {
    divergenciaId: number;
    codigo: string;
    comparacaoId: number;
    lojaId: string;

    gravidade: GravidadeDivergencia;
    status: StatusDivergencia;

    campo: string | null;
    numeroItem: number;
    ean: string | null;

    numeroNota: number;
    cnpjEmitente: string | null;
    nomeEmitente: string | null;
    chaveAcesso: string;
    cfop: string | null;

    dataDeteccao: string;
    tipo: string | null;

    impactoFinanceiro: number | null;
    impactoUnidades: number | null;
    porQueImporta: string | null;
};

/**
 * Contrato retornado pelo GET /api/divergencias/{id}.
 * Possui os campos da listagem e informações adicionais.
 */
export type DivergenciaApiDto = DivergenciaListaApiDto & {
    lojaRazaoSocial: string;

    serie: number;
    valorTotalNota: number;

    codigoProduto: string | null;

    valorXml: string | null;
    valorErp: string | null;
    diferenca: number | null;

    transcricao: string | null;
    transcricaoGeradaPorIa: boolean;

    observacao: string | null;
    dataResolucao: string | null;

    historico: HistoricoDivergenciaDto[];
};

/**
 * Filtros aceitos pelo GET /api/divergencias.
 */
export type FiltroDivergenciaDto = {
    pagina?: number;
    tamanho?: number;
    busca?: string;
    gravidade?: GravidadeDivergencia;
    status?: StatusDivergencia;
    lojaId?: string;
    dataInicio?: string;
    dataFim?: string;
};

/**
 * Modelo de apresentação utilizado pela interface.
 * Não representa diretamente o DTO retornado pela API.
 */
export type Divergencia = {
    divergenciaId: number;
    codigo: string;
    comparacaoId: number;
    lojaId: string;

    gravidade: GravidadeDivergencia;
    status: StatusDivergencia;

    campoComparado: string | null;
    tipoDivergencia: string | null;

    numeroItem: number;
    codigoProduto: string | null;
    ean: string | null;

    valorXml: string | null;
    valorERP: string | null;
    impactoFinanceiro: number | null;

    chaveDocumento: string;
    numeroNota: number;
    serie: number;
    valorTotalNota: number;

    nomeEmitente: string | null;
    cnpjEmitente: string | null;
    cfop: string | null;

    dataDeteccao: string;
    dataResolucao: string | null;
    observacao: string | null;

    transcricao: string | null;
    transcricaoGeradaPorIa: boolean;

    historico: HistoricoDivergenciaDto[];

    descricao?: string;
    acaoRecomendada?: string;
};

export type ItemNotaFiscalDto = {
    numeroItem: number;
    codigoProduto: string;
    ean: string;
    NCM: string;
    CFOP: string;
    descricao: string;
    unidade: string;
    quantidade: number;
    valorUnitario: number;
    valorTotal: number;
};

export type ItemMovimentacaoErpDto = {
    codigoProduto: string;
    quantidade: number;
    unidade: string;
    CFOP: string;
    ean: string;
    NCM: string;
    valorUnitario: number;
    valorTotal: number;
};

export type RespostaPaginada<T> = {
    itens: T[];
    pagina: number;
    tamanho: number;
    total: number;
    totalPaginas: number;
};
