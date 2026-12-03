import * as yup from "yup";

export const editarNomeEmail = yup.object({
    nome: yup.string().trim().required("Informe o nome."),
    email: yup.string().trim().email("E-mail inválido.").required("Informe o e-mail."),
});

export const editarSenha = yup.object({
    senhaAtual: yup.string().required("Informe a senha atual."),
    novaSenha: yup.string().required("Informe a nova senha."),
});
