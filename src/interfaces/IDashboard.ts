export type PeriodoDashboard = "Ultimos30Dias" | "Trimestre" | "Semestre";

export interface IDashboardFiltros {
    periodo: PeriodoDashboard;
    lojaId?: string;
}

export interface IDivergenciaPorGravidade {
    gravidade: string;
    total: number;
}

export interface IResumoDashboardResponse {
    periodo: PeriodoDashboard;
    inicio: string;
    fim: string;
    notasAnalisadas: number;
    variacaoNotasPercentual: number;
    notasValidadas: number;
    percentualValidadas: number;
    notasComDivergencias: number;
    totalDivergencias: number;
    divergenciasAbertas: number;
    porGravidade: IDivergenciaPorGravidade[];
    metaNotas: number;
    percentualMeta: number;
}

export interface IEvolucaoMes {
    mes: string;
    notasAnalisadas: number;
    notasValidadas: number;
    divergencias: number;
    meta: number | null;
}

export interface IEvolucaoDashboardResponse {
    periodo: PeriodoDashboard;
    meses: IEvolucaoMes[];
}