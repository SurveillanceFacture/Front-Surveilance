"use client";

import { useEffect, useState } from "react";
import { listarEmpresas } from "@/services/empresaService";
import type { IEmpresa } from "@/interfaces/IEmpresa";

export function useEmpresas() {
    const [empresas, setEmpresas] = useState<IEmpresa[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState<string | null>(null);

    async function carregarEmpresas() {
        try {
            setCarregando(true);
            setErro(null);

            const resposta = await listarEmpresas();

            setEmpresas(resposta.itens);
        } catch (error) {
            console.error("Erro ao carregar empresas:", error);
            setErro("Não foi possível carregar as empresas.");
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarEmpresas();
    }, []);

    return {
        empresas,
        carregando,
        erro,
        atualizarEmpresas: carregarEmpresas
    };
}