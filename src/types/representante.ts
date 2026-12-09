export type RepresentanteRequest = {
    nomeUsuario: string;
    email: string;
    tipoUsuarioId: number;
    novaSenha?: string;
};

export type RepresentanteCadastroRequest = RepresentanteRequest & {
    senha: string;
};