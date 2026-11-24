export type RepresentanteRequest = {
    nomeUsuario: string;
    email: string;
    tipoUsuarioId: number;
};

export type RepresentanteCadastroRequest = RepresentanteRequest & {
    senha: string;
};