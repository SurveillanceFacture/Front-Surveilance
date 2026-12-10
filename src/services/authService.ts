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

/** POST /api/Autenticacao/esqueci-senha — envia o código de redefinição por e-mail (204). */
export async function solicitarRedefinicaoSenha(email: string): Promise<void> {
    await api.post("Autenticacao/esqueci-senha", { email });
}

/** POST /api/Autenticacao/redefinir-senha — troca a senha usando o código recebido por e-mail (204). */
export async function redefinirSenhaComCodigo(email: string, codigo: string, novaSenha: string): Promise<void> {
    await api.post("Autenticacao/redefinir-senha", { email, codigo, novaSenha });
}

/** POST /api/Autenticacao/renovar — emite um novo token para a sessão em andamento. */
export async function renovarSessao(): Promise<ILoginResponse> {
    const resposta = await api.post<ILoginResponse>("Autenticacao/renovar");
    return resposta.data;
}
