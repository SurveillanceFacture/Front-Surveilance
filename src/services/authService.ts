import { api } from "./api";
import { ILoginRequest, ILoginResponse } from "@/interfaces/ILogin";

export async function fazerLogin( dados: ILoginRequest): Promise<ILoginResponse> {
    const resposta = await api.post<ILoginResponse>(
        "Autenticacao/login",
        dados
    );
    return resposta.data;
}