
import type { IAnaliseResponse } from "@/interfaces/IAnalise";
import { api } from "@/services/api";

export async function enviarAnalise(
    arquivos: File[]
): Promise<IAnaliseResponse> {
    const formData = new FormData();

    arquivos.forEach((arquivo) => {
        formData.append("arquivos", arquivo);
    });

    const resposta = await api.post<IAnaliseResponse>(
        "analises",
        formData
    );

    return resposta.data;
}
