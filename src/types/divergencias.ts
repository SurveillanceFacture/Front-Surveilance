// Valores textuais compatíveis com os enums do backend.
export type GravidadeDivergencia =
    | "Baixa"
    | "Media"
    | "Alta"
    | "Critica";

export type StatusDivergencia =
    | "Aberta"
    | "EmAnalise"
    | "Resolvida"
    | "Justificada";

// Histórico de alterações da divergência.
export type HistoricoDivergenciaDto = {
    statusAnterior: StatusDivergencia;
    statusNovo: StatusDivergencia;
    usuario: string;
    observacao: string | null;
    dataAlteracao: string;
};

// Contrato retornado pela API.
export type DivergenciaApiDto = {
    divergenciaId: number;
    codigo: string;
    comparacaoId: number;
    lojaId: string;
    lojaRazaoSocial: string;

    gravidade: GravidadeDivergencia;
    status: StatusDivergencia;

    tipo: string;
    impactoFinanceiro: number | null;
    impactoUnidades: number | null;
    porQueImporta: string | null;

    campo: string;
    numeroItem: number | null;
    codigoProduto: string | null;
    ean: string | null;

    valorXml: string | null;
    valorErp: string | null;

    diferenca: number | null;

    numeroNota: number;
    serie: number;
    valorTotalNota: number;

    cnpjEmitente: string | null;
    nomeEmitente: string | null;
    chaveAcesso: string;
    cfop: string | null;

    dataDeteccao: string;
    dataResolucao: string | null;
    observacao: string | null;

    transcricao: string | null;
    transcricaoGeradaPorIa: boolean;

    historico: HistoricoDivergenciaDto[];
};

// Modelo utilizado pela interface após adaptar o retorno da API.
export type Divergencia = {
    divergenciaId: number;
    codigo: string;
    comparacaoId: number;
    lojaId: string;

    gravidade: GravidadeDivergencia;
    status: StatusDivergencia;

    campoComparado: string;
    tipoDivergencia: string;

    numeroItem: number | null;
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
    // Campos opcionais de apresentação, caso sejam fornecidos futuramente.
    descricao?: string;
    acaoRecomendada?: string;
};

// Mantidos para compatibilidade com outros componentes do projeto.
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


export type DivergenciaListaApiDto = {
    divergenciaId: number;
    codigo: string;
    comparacaoId: number;
    lojaId: string;
    gravidade: GravidadeDivergencia;
    status: StatusDivergencia;
    campo: string;
    numeroItem: number | null;
    codigoProduto: string | null;
    ean: string | null;
    numeroNota: number;
    cnpjEmitente: string;
    nomeEmitente: string;
    chaveAcesso: string;
    cfop: string;
    dataDeteccao: string;

    valorXml: string | null;
    valorErp: string | null;
    diferenca: number | null;

    tipo: string;
    impactoFinanceiro: number | null;
    impactoUnidades: number | null;
    porQueImporta: string | null;


};

// Resposta paginada da API.
export type RespostaPaginada<T> = {
    itens: T[];
    pagina: number;
    tamanho: number;
    total: number;
    totalPaginas: number;
};