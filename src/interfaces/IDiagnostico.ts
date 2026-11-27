interface IDivergencia {
    id: string;
    fornecedor: string;
    numeroNota: string;
    chaveAcesso: string;
    gravidade: "Crítica" | "Alta" | "Média" | "Baixa";
    status: "Ativo" | "Em revisão" | "Resolvido";
}