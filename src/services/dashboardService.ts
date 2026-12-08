import {IDashboardFiltros, IEvolucaoDashboardResponse, IResumoDashboardResponse} from "@/interfaces/IDashboard";
import {api} from "@/services/api";


export async function obterResumoDashboard(
    filtros: IDashboardFiltros
): Promise<IResumoDashboardResponse> {
    try {
        const resposta = await api.get("dashboard/resumo", {
            params: {
                periodo: filtros.periodo,
                lojaId: filtros.lojaId || undefined,
            },
        });
        return resposta.data;
    } catch (error) {
        throw error;
    }
}

export async function obterEvolucaoDashboard(
    filtros: IDashboardFiltros
): Promise<IEvolucaoDashboardResponse> {
    try {
        const resposta = await api.get("dashboard/evolucao", {
            params: {
                periodo: filtros.periodo,
                lojaId: filtros.lojaId || undefined,
            },
        });
        return resposta.data;
    } catch (error) {
        throw error;
    }
}