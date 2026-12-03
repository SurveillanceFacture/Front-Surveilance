import { api } from "./api";

export async function editarUsuario( dados: any , id: string) {

    try {
        const response = await api.put(`usuarios/${id}`, dados);

        return response.data;
    }catch (error) {
        console.error(error)
    }

}

export async function editarSenha(dados: { senhaAtual: string; novaSenha: string }) {
    try {
        const response = await api.put(`usuarios/me/senha`, dados);
        return response.data;
    } catch (error) {
        console.error(error);
        throw error;
    }
}

export async function editarNomeEmail(dados: { nome: string; email: string }) {
    try {
        const response = await api.put(`usuarios/me/email`, dados);
        return response.data;
    } catch (error) {
        console.error(error);
        throw error;
    }
}