// Valores textuais compatíveis com o enum do backend.
export type GravidadeDivergencia = "Baixa" | "Media" | "Alta" | "Critica";
export type StatusDivergencia = 1 | 2 | 3 | 4;

// Estrutura correspondente ao DivergenciasDto.
export type DivergenciasDto = {
    comparacaoId: number;
    numeroItem: number | null;
    codigoProduto: string | null;
    tipoDivergencia: string;
    acaoRecomendada: string;
    descricao: string;
    ean: string | null;
    campoComparado: string;
    valorXml: string | null;
    valorERP: string | null;
    gravidade: GravidadeDivergencia;
    impactoFinanceiro: number;
    dataDeteccao: string;
};

// Dados adicionais usados somente para a apresentação da tela.
// Não fazem parte do DivergenciasDto enviado pelo backend.
export type Divergencia = DivergenciasDto & {
    divergenciaId: string;
    status: StatusDivergencia;
    chaveDocumento: string;
    observacao: string | null;
    resolvidoPorUsuarioId: string | null;
    dataResolucao: string | null;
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