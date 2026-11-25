export interface IUsuario {
    usuarioId: string;
    nome: string;
    tipoUsuario: string;
    expiraEm: string;
    deveTrocarSenha: boolean;
    email?: string;
}
