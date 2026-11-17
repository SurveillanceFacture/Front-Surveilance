
"use client";

import styles from "./tabela.module.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSliders } from "@fortawesome/free-solid-svg-icons";
import { useEffect, useState } from "react";
import Acoes from "../modals/acoes/acoes";
import Cadastro from "../modals/cadastro";
import Notificacao from "../notificacao/notificacao";


interface TabelaEmpresaProps {
    pesquisa: string;
}

type Empresa = {
    cnpj: string;
    nome: string;
    tipo: string;
    ativo: boolean;
};

export default function TabelaEmpresas({ pesquisa }: TabelaEmpresaProps) {
    const [empresas, setEmpresas] = useState<Empresa[]>([
        { cnpj: "00.000.000/0000-01", nome: "Empresa 01", tipo: "Matriz", ativo: true },
        { cnpj: "00.000.000/0000-02", nome: "Empresa 02", tipo: "Filial", ativo: true },
        { cnpj: "00.000.000/0000-03", nome: "Empresa 03", tipo: "Matriz", ativo: true },
        { cnpj: "00.000.000/0000-04", nome: "Empresa 04", tipo: "Filial", ativo: true },
    ]);

    const [paginaAtual, setPaginaAtual] = useState(1);

    const [empresaSelecionada, setEmpresaSelecionada] =
        useState<Empresa | null>(null);

    const [empresaEmEdicao, setEmpresaEmEdicao] =
        useState<Empresa | null>(null);

    const [notificacao, setNotificacao] = useState<{
        titulo: string;
        mensagem: string;
    } | null>(null);

    const empresasFiltradas = empresas
        .filter((empresa) => {
            const termo = pesquisa.toLowerCase().trim();

            return (
                empresa.cnpj.includes(termo) ||
                empresa.nome.toLowerCase().includes(termo) ||
                empresa.tipo.toLowerCase().includes(termo)
            );
        })
        .sort((a, b) => Number(b.ativo) - Number(a.ativo));

    const itensPorPagina = 7;

    const totalPaginas = Math.ceil(
        empresasFiltradas.length / itensPorPagina
    );

    const indiceInicial = (paginaAtual - 1) * itensPorPagina;

    const empresasPaginadas = empresasFiltradas.slice(
        indiceInicial,
        indiceInicial + itensPorPagina
    );

    function mudarPagina(pagina: number) {
        if (pagina >= 1 && pagina <= totalPaginas) {
            setPaginaAtual(pagina);
        }
    }

    useEffect(() => {
        setPaginaAtual(1);
    }, [pesquisa]);

    function inativarEmpresa(empresa: Empresa) {
        const confirmar = window.confirm(
            `Deseja realmente inativar a empresa ${empresa.nome}?`
        );

        if (!confirmar) return;

        setEmpresas((atual) =>
            atual.map((item) =>
                item.cnpj === empresa.cnpj
                    ? { ...item, ativo: false }
                    : item
            )
        );

        setEmpresaSelecionada(null);

        setNotificacao({
            titulo: "Sucesso",
            mensagem: `A empresa ${empresa.nome} foi inativada com sucesso!`,
        });
    }

    function reativarEmpresa( empresa: typeof empresas[number]) {
        const confirmar = window.confirm(
            `Deseja realmente reativar a empresa ${empresa.nome}?`
        );

        if (!confirmar) return;

        setEmpresas((atual) =>
            atual.map((item) =>
                item.cnpj === empresa.cnpj
                    ? { ...item, ativo: true }
                    : item
            )
        );

        setEmpresaSelecionada(null);

        setNotificacao({
            titulo: "Sucesso",
            mensagem: `A empresa ${empresa.nome} foi reativada com sucesso!`,
        })
    }

    return (
        <>
            <table className={styles.tabela}>
                <thead>
                    <tr>
                        <th>CNPJ DA EMPRESA</th>
                        <th>NOME DA EMPRESA</th>
                        <th>TIPO</th>
                        <th>AÇÕES</th>
                    </tr>
                </thead>

                <tbody>
                    {empresasPaginadas.map((empresa) => (
                        <tr
                            key={empresa.cnpj}
                            className={!empresa.ativo ? styles.inativado : ""}
                        >
                            <td>{empresa.cnpj}</td>
                            <td>{empresa.nome}</td>
                            <td>{empresa.tipo}</td>

                            <td>
                                <div className={styles.containerAcoes}>
                                    <button
                                        type="button"
                                        className={styles.botaoAcao}
                                        aria-label={`Configurar ${empresa.nome}`}
                                        title="Configurar empresa"
                                        onClick={() =>
                                            setEmpresaSelecionada(
                                                empresaSelecionada?.cnpj === empresa.cnpj
                                                    ? null
                                                    : empresa
                                            )
                                        }
                                    >
                                        <span className={styles.spanAcoes}>
                                            <FontAwesomeIcon
                                                icon={faSliders}
                                                size="1x"
                                            />
                                        </span>
                                    </button>

                                    {empresaSelecionada?.cnpj === empresa.cnpj && (

                                        <Acoes
                                            ativo={empresa.ativo}
                                            onFechar={() => setEmpresaSelecionada(null)}

                                            onEditar={() => {
                                                setEmpresaEmEdicao(empresa);
                                                setEmpresaSelecionada(null);
                                            }}

                                            onInativar={() => inativarEmpresa(empresa)}

                                            onReativar={() => reativarEmpresa(empresa)}

                                          
                                        />

                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className={styles.paginacao}>
                <span>
                    Mostrando{" "}
                    {empresasFiltradas.length === 0 ? 0 : indiceInicial + 1}
                    {" "}até{" "}
                    {Math.min(
                        indiceInicial + itensPorPagina,
                        empresasFiltradas.length
                    )}
                    {" "}de {empresasFiltradas.length} empresas
                </span>

                <div className={styles.navegacao}>
                    <button
                        onClick={() => mudarPagina(paginaAtual - 1)}
                        disabled={paginaAtual === 1}
                    >
                        Anterior
                    </button>

                    {Array.from(
                        { length: totalPaginas },
                        (_, index) => index + 1
                    ).map((pagina) => (
                        <button
                            key={pagina}
                            onClick={() => mudarPagina(pagina)}
                            className={
                                paginaAtual === pagina
                                    ? styles.paginaAtiva
                                    : ""
                            }
                        >
                            {pagina}
                        </button>
                    ))}

                    <button
                        onClick={() => mudarPagina(paginaAtual + 1)}
                        disabled={
                            paginaAtual === totalPaginas ||
                            totalPaginas === 0
                        }
                    >
                        Próxima
                    </button>
                </div>
            </div>

            {empresaEmEdicao && (
                <Cadastro
                    tipo="empresa"
                    modo="editar"
                    dados={empresaEmEdicao}
                    onFechar={() => setEmpresaEmEdicao(null)}
                />
            )}

            {notificacao && (
                <Notificacao
                    titulo={notificacao.titulo}
                    mensagem={notificacao.mensagem}
                    duracao={6000}
                    onFechar={() => setNotificacao(null)}
                />
            )}
        </>
    );
}
