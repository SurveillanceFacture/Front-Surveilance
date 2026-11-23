
import { api } from "./api";

export interface LoginRequest {
    email: string;
    senha: string;
}

export interface LoginResponse {
    token: string;
    nome: string;
    tipoUsuario: string;
    usuarioId: string;
    expiraEm: string;
    deveTrocarSenha: boolean;
}

export async function fazerLogin( dados: LoginRequest): Promise<LoginResponse> {
    const resposta = await api.post<LoginResponse>(
        "Autenticacao/login",
        dados
    );

    return resposta.data;
}
