"use client";
import { useEffect, useState } from "react";
import { listarRepresentantes } from "@/services/representanteService";
import type { IRepresentanteTabela } from "@/interfaces/IRepresentante";

const MENSAGEM_ERRO = "Não foi possível carregar os representantes.";

async function buscarRepresentantes(): Promise<IRepresentanteTabela[]> {
    const usuarios = await listarRepresentantes();

    return usuarios
        .filter(u => u.tipoUsuarioId === 2 || u.tipoUsuarioId === 3)
        .map(u => ({
            usuarioId: u.usuarioId,
            nome: u.nomeUsuario,
            email: u.email,
            empresa: u.lojas?.map(l => l.razaoSocial).join(", ") || "Não vinculado",
            tipo: u.tipoUsuario,
            tipoUsuarioId: u.tipoUsuarioId,
            ativo: u.status
        }));
}

export function useRepresentantes() {
    const [representantes, setRepresentantes] = useState<IRepresentanteTabela[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState<string | null>(null);

    useEffect(() => {
        let ativo = true;

        buscarRepresentantes()
            .then(dados => {
                if (ativo) setRepresentantes(dados);
            })
            .catch(error => {
                console.error("Erro ao carregar representantes:", error);
                if (ativo) setErro(MENSAGEM_ERRO);
            })
            .finally(() => {
                if (ativo) setCarregando(false);
            });

        return () => {
            ativo = false;
        };
    }, []);

    async function atualizarRepresentantes() {
        try {
            setCarregando(true);
            setErro(null);
            setRepresentantes(await buscarRepresentantes());
        } catch (error) {
            console.error("Erro ao carregar representantes:", error);
            setErro(MENSAGEM_ERRO);
        } finally {
            setCarregando(false);
        }
    }

    return { representantes, carregando, erro, atualizarRepresentantes };
}
