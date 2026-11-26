import { api } from "./api";
import { ILoginRequest, ILoginResponse } from "@/interfaces/ILogin";

export async function fazerLogin(dados: ILoginRequest): Promise<ILoginResponse> {
    try {
        const resposta = await api.post<ILoginResponse>(
            "Autenticacao/login",
            dados
        );
        return resposta.data;
    } catch (error) {
        throw error
    }
}