import { useState } from "react";
import { enviarAnalise } from "@/services/analiseService";
import { IAnaliseResponse } from "@/interfaces/IAnalise";

export function useAnalise() {
    const [resultado, setResultado] = useState<IAnaliseResponse | null>(null);
    const [carregando, setCarregando] = useState(false);
    const [erroAnalise, setErroAnalise] = useState("");

    const analisar = async (arquivos: File[]) => {
        setCarregando(true);
        setErroAnalise("");
        setResultado(null);

        try {
            const dados = await enviarAnalise(arquivos);
            setResultado(dados);
            return dados;
        } catch (error: any) {
            const mensagem =
                error?.response?.data?.detail ||
                error?.response?.data?.title ||
                "Não foi possível enviar os arquivos para análise.";
            setErroAnalise(mensagem);
            return null;
        } finally {
            setCarregando(false);
        }
    };

    const limparResultado = () => {
        setResultado(null);
        setErroAnalise("");
    };

    return {
        resultado,
        carregando,
        erroAnalise,
        analisar,
        limparResultado,
    };
}