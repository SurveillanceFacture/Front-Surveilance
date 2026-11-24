export type TipoUsuario =
    | "Administrador"
    | "Auditor"
    | "Gerente";

export type StatusAutenticacao =
    | "autenticado"
    | "nao-autenticado"
    | "carregando"
    | "troca-senha-pendente";