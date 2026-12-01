"use client";
import { useEffect, useState } from "react";
import { listarRepresentantes } from "@/services/representanteService";
import { listarEmpresas } from "@/services/empresaService";
import type { IRepresentanteTabela } from "@/interfaces/IRepresentante";

export function useRepresentantes() {
    const [representantes, setRepresentantes] = useState<IRepresentanteTabela[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState<string | null>(null);

    async function carregarRepresentantes() {
        try {
            setCarregando(true);
            setErro(null);

            const [respostaUsuarios, respostaEmpresas] = await Promise.all([
                listarRepresentantes(),
                listarEmpresas()
            ]);

            const usuarios = respostaUsuarios.itens;
            const empresas = respostaEmpresas.itens;


            const dadosTabela = usuarios
                .filter(usuario =>
                    usuario.tipoUsuarioId === 2 ||
                    usuario.tipoUsuarioId === 3
                )
                .map(usuario => {
                    const vinculos = empresas.filter(empresa =>
                        usuario.tipoUsuarioId === 2
                            ? empresa.auditor?.usuarioId === usuario.usuarioId
                            : empresa.gerente?.usuarioId === usuario.usuarioId
                    );

                    return {
                        usuarioId: usuario.usuarioId,
                        nome: usuario.nomeUsuario,
                        email: usuario.email,
                        empresa: vinculos.length > 0
                            ? vinculos.map(empresa => empresa.razaoSocial).join(", ")
                            : "Não vinculado",
                        tipo: usuario.tipoUsuario,
                        tipoUsuarioId: usuario.tipoUsuarioId,
                        ativo: usuario.status
                    };
                });

            setRepresentantes(dadosTabela);


            setRepresentantes(dadosTabela);

        } catch (error) {
            console.error("Erro ao carregar representantes:", error);
            setErro("Não foi possível carregar os representantes.");
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarRepresentantes();
    }, []);

    return {
        representantes,
        carregando,
        erro,
        atualizarRepresentantes: carregarRepresentantes
    };
}