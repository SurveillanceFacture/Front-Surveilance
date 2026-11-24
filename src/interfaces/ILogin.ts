export interface ILoginRequest {
    email: string;
    senha: string;
}

export interface ILoginResponse {
    token: string;
    nome: string;
    tipoUsuario: string;
    usuarioId: string;
    expiraEm: string;
    deveTrocarSenha: boolean;
}