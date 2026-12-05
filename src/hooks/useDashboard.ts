import { useEffect, useState } from "react";
import {IEvolucaoDashboardResponse, IResumoDashboardResponse, PeriodoDashboard} from "@/interfaces/IDashboard";
import {obterEvolucaoDashboard, obterResumoDashboard} from "@/services/dashboard";

export function useDashboard(periodo: PeriodoDashboard, lojaId?: string) {
    const [resumo, setResumo] = useState<IResumoDashboardResponse | null>(null);
    const [evolucao, setEvolucao] = useState<IEvolucaoDashboardResponse | null>(null);
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState<string | null>(null);

    useEffect(() => {
        let cancelado = false;

        async function carregar() {
            setCarregando(true);
            setErro(null);

            try {
                const [resumoResposta, evolucaoResposta] = await Promise.all([
                    obterResumoDashboard({ periodo, lojaId }),
                    obterEvolucaoDashboard({ periodo, lojaId }),
                ]);

                if (cancelado) return;

                setResumo(resumoResposta);
                setEvolucao(evolucaoResposta);
            } catch {
                if (cancelado) return;
                setErro("Não foi possível carregar os dados do painel.");
            } finally {
                if (!cancelado) setCarregando(false);
            }
        }

        carregar();

        return () => {
            cancelado = true;
        };
    }, [periodo, lojaId]);

    return { resumo, evolucao, carregando, erro };
}