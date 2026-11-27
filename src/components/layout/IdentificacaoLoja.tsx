"use client";

import { useUser } from "@/contexts/UserContext";
import { obterLocalizacaoEmpresa } from "@/utils/localizacaoEmpresa";

export default function IdentificacaoLoja() {
    const { lojaSelecionada } = useUser();

    if (!lojaSelecionada) {
        return <span>Todas as empresas</span>;
    }

    const localizacao = obterLocalizacaoEmpresa(
        lojaSelecionada.cnpj
    );

    return (
        <span style={{ color: "#4a4a4a", fontSize: "12px" }}>
            {lojaSelecionada.razaoSocial} - {localizacao}
        </span>
    );
}