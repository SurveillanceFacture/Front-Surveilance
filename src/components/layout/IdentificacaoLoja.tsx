
"use client";

import { useUser } from "@/contexts/UserContext";

export default function IdentificacaoLoja() {
    const { lojaSelecionada } = useUser();

    if (!lojaSelecionada) {
        return (
            <span style={{ color: "#4a4a4a", fontSize: "12px" }}>
                Todas as empresas
            </span>
        );
    }

    const cidade = lojaSelecionada.cidade?.trim();
    const uf = lojaSelecionada.uf?.trim();

    const localizacao = [cidade, uf]
        .filter(Boolean)
        .join("/");

    return (
        <span style={{ color: "#4a4a4a", fontSize: "12px" }}>
            {lojaSelecionada.razaoSocial} - {localizacao || "Localização não informada"}
        </span>
    );
}
