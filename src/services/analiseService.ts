import { IAnaliseResponse } from "@/types/analise";
import {api} from "@/services/api";

export async function enviarAnalise(arquivos: File[]): Promise<IAnaliseResponse> {
    try {
        const formData = new FormData();

        arquivos.forEach((arquivo) => {
            formData.append("arquivos", arquivo);
        });

        const resposta = await api.post("analises", formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });

        return resposta.data;
    } catch (error) {
        throw error;
    }
}