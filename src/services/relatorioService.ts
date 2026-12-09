import { api } from "@/services/api";
import type {
    IResultadoEstoque,
    IResultadoFechamento,
    IResultadoRanking,
    IResumoPeriodo,
} from "@/interfaces/IRelatorio";

type Periodo = { inicio?: string; fim?: string };

const limpar = (p: Periodo) => ({
    inicio: p.inicio || undefined,
    fim: p.fim || undefined,
});

export const relatorioService = {
    /** GET /api/resumo-periodo — texto executivo (IA quando disponível, template caso contrário). */
    async resumo(p: Periodo): Promise<IResumoPeriodo> {
        const r = await api.get<IResumoPeriodo>("resumo-periodo", { params: limpar(p) });
        return r.data;
    },

    /** GET /api/fechamento — conciliação de valores XML x ERP por loja/mês/tipo. */
    async fechamento(p: Periodo): Promise<IResultadoFechamento> {
        const r = await api.get<IResultadoFechamento>("fechamento", { params: limpar(p) });
        return r.data;
    },

    /** GET /api/estoque — estoque pelas notas x ERP até o mês informado. */
    async estoque(ate?: string): Promise<IResultadoEstoque> {
        const r = await api.get<IResultadoEstoque>("estoque", { params: { ate: ate || undefined } });
        return r.data;
    },

    /** GET /api/ranking — onde está a perda: por loja, mês, fornecedor e tipo. */
    async ranking(p: Periodo): Promise<IResultadoRanking> {
        const r = await api.get<IResultadoRanking>("ranking", { params: limpar(p) });
        return r.data;
    },
};
