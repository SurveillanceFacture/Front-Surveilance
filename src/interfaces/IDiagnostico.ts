
import type {
    SituacaoCorrecao,
    RiscoFiscal,
    GravidadeDivergencia,
    StatusDivergencia
} from "@/types/diagnostico";

export interface AlteracaoDiagnostico {
    campo: string;
    antes: string;
    depois: string;
    derivada: boolean;
}

export interface CorrecaoDiagnostico {
    situacao: SituacaoCorrecao;
    propostaId: string | null;
    expiraEm: string | null;
    alteracoes: AlteracaoDiagnostico[];
    motivoSemCorrecao: string | null;
}

export interface ItemDiagnostico {
    divergenciaId: number;
    codigo: string;
    titulo: string;
    campo: string | null;
    numeroItem: number;
    ean: string | null;
    gravidade: GravidadeDivergencia;
    status: StatusDivergencia;
    valorXml: string | null;
    valorErp: string | null;
    transcricao: string | null;
    transcricaoGeradaPorIa: boolean;

    tipo: string | null;
    impactoFinanceiro: number | null;
    impactoUnidades: number | null;
    porQueImporta: string | null;

    correcao: CorrecaoDiagnostico;
}

export interface Diagnostico {
    comparacaoId: number;
    lojaId: string;
    lojaRazaoSocial: string;
    chaveAcesso: string;
    numeroNota: number;
    serie: number;
    cnpjEmitente: string | null;
    nomeEmitente: string | null;
    dataComparacao: string;
    statusComparacao: string;
    resumo: string | null;
    resumoGeradoPorIa: boolean;
    totalApontamentos: number;
    totalAbertos: number;
    totalCorrigiveis: number;
    riscoFiscal: RiscoFiscal;
    itens: ItemDiagnostico[];
}

export interface ItemNotaFiscal {
    numero_item: number;
    codigo_produto: string;
    ean: string;
    ncm: string;
    cfop: string;
    descricao: string;
    unidade: string;
    quantidade: number;
    valor_unitario: number;
    valor_total: number;
}

export interface NotaFiscal {
    chave_acesso: string;
    numero_nota: number;
    serie: number;
    data_emissao: string;
    cnpj_emitente: string;
    nome_emitente?: string | null;
    cnpj_destinatario: string;
    modelo?: number | null;
    valor_total: number;
    itens: ItemNotaFiscal[];
}

export interface PropostaCorrecaoRequest {
    notaFiscal: NotaFiscal;
    erp: Record<string, unknown>;
}

export interface AplicarCorrecoesRequest {
    propostaIds: string[];
    notaFiscal: NotaFiscal;
    erp: Record<string, unknown>;
}

export interface ConfirmarCorrecoesRequest {
    comparacaoId: number;
    notaFiscal: NotaFiscal;
    erp: Record<string, unknown>;
}

export interface ItemRevisao {
    numeroItem: number | null;
    ean: string | null;
    campo: string;
    gravidade: GravidadeDivergencia;
    valorXml: string | null;
    valorErp: string | null;
    transcricao: string;
    geradoPorIa: boolean;
    correcaoAutomatica: boolean;
    motivoSemCorrecao: string | null;
    propostaId: string | null;
}

export interface PropostaItem {
    propostaId: string;
    numeroItem: number;
    ean: string | null;
    idLancamento: string;
    indiceItem: number;
    alteracoes: AlteracaoDiagnostico[];
    explicacao: string;
    explicacaoGeradaPorIa: boolean;
    expiraEm: string;
}

export interface PropostaCorrecaoResponse {
    comparacaoId: number;
    totalDivergencias: number;
    totalCorrigiveis: number;
    resumo: string;
    resumoGeradoPorIa: boolean;
    itens: ItemRevisao[];
    propostas: PropostaItem[];
}

export interface DivergenciaRestante {
    numeroItem: number | null;
    ean: string | null;
    campo: string;
    gravidade: GravidadeDivergencia;
}

export interface AplicacaoCorrecaoResponse {
    correcoesAplicadas: number;
    divergenciasComCorrecaoGerada: number;
    hashErpDepois: string;
    restantes: DivergenciaRestante[];
    erpCorrigido: Record<string, unknown> | null;
}

export interface ConfirmacaoCorrecaoResponse {
    confirmadas: number;
    reabertas: number;
    restantes: DivergenciaRestante[];
}
