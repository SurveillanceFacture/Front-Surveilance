"use client";

import { useEffect, useState } from "react";

import styles from "./relatorio.module.css";
import { relatorioService } from "@/services/relatorioService";

import type {
    IItemRanking,
    IResultadoEstoque,
    IResultadoFechamento,
    IResultadoRanking,
    IResumoPeriodo,
} from "@/interfaces/IRelatorio";

type Aba = "resumo" | "fechamento" | "estoque" | "ranking";

const abas: { id: Aba; rotulo: string }[] = [
    { id: "resumo", rotulo: "Resumo" },
    { id: "fechamento", rotulo: "Fechamento" },
    { id: "estoque", rotulo: "Estoque" },
    { id: "ranking", rotulo: "Ranking de perdas" },
];

type Dados = {
    resumo?: IResumoPeriodo;
    fechamento?: IResultadoFechamento;
    estoque?: IResultadoEstoque;
    ranking?: IResultadoRanking;
};

const moeda = (v: number | null | undefined) =>
    (v ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const inteiro = (v: number | null | undefined) =>
    (v ?? 0).toLocaleString("pt-BR");

const causas: Record<string, string> = {
    LancamentoDuplicado: "Lançamento duplicado",
    LancamentoSemNota: "Lançamento sem nota",
    NotaInvalidaLancada: "Nota inválida lançada",
    NotaSemLancamento: "Nota sem lançamento",
    UnidadeNaoConvertida: "Unidade não convertida",
    QuantidadeDiferente: "Quantidade diferente",
};

const nomeCausa = (c: string) => causas[c] ?? c;

// Onde cada aba lê o período: o estoque usa só o mês final ("até").
export default function RelatorioPeriodo({ onFechar }: { onFechar: () => void }) {
    const [aba, setAba] = useState<Aba>("resumo");

    // Período digitado x período aplicado (a consulta só roda ao clicar em "Aplicar").
    const [inicioDigitado, setInicioDigitado] = useState("");
    const [fimDigitado, setFimDigitado] = useState("");
    const [periodo, setPeriodo] = useState({ inicio: "", fim: "" });

    const [dados, setDados] = useState<Dados>({});
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState("");

    function aplicar() {
        if (inicioDigitado && fimDigitado && inicioDigitado > fimDigitado) {
            setErro("O início do período não pode ser depois do fim.");
            return;
        }

        setErro("");
        setDados({});
        setPeriodo({ inicio: inicioDigitado, fim: fimDigitado });
    }

    // Carrega só a aba aberta (o resumo, por exemplo, chama a IA no back).
    useEffect(() => {
        if (dados[aba]) return;

        let ativo = true;

        async function carregar() {
            setCarregando(true);
            setErro("");

            try {
                const resultado =
                    aba === "resumo" ? await relatorioService.resumo(periodo)
                        : aba === "fechamento" ? await relatorioService.fechamento(periodo)
                            : aba === "estoque" ? await relatorioService.estoque(periodo.fim)
                                : await relatorioService.ranking(periodo);

                if (ativo) setDados((d) => ({ ...d, [aba]: resultado }));
            } catch (e: any) {
                if (ativo) {
                    setErro(
                        e?.response?.data?.detail ||
                        e?.response?.data?.title ||
                        "Não foi possível carregar este relatório."
                    );
                }
            } finally {
                if (ativo) setCarregando(false);
            }
        }

        carregar();

        return () => { ativo = false; };
    }, [aba, periodo, dados]);

    return (
        <div className={styles.fundoModal} onClick={onFechar}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.topo}>
                    <h2>Relatório do período</h2>
                    <button type="button" className={styles.btnFechar} onClick={onFechar} aria-label="Fechar">
                        ×
                    </button>
                </div>

                <div className={styles.periodo}>
                    <label>
                        De
                        <input type="month" value={inicioDigitado} onChange={(e) => setInicioDigitado(e.target.value)} />
                    </label>
                    <label>
                        Até
                        <input type="month" value={fimDigitado} onChange={(e) => setFimDigitado(e.target.value)} />
                    </label>
                    <button type="button" className={styles.btnAplicar} onClick={aplicar}>
                        Aplicar
                    </button>
                </div>

                <span className={styles.nota}>
                    Considera todas as lojas sob sua responsabilidade. Sem datas, usa todo o histórico enviado.
                </span>

                <div className={styles.abas} role="tablist">
                    {abas.map((a) => (
                        <button
                            key={a.id}
                            type="button"
                            role="tab"
                            aria-selected={aba === a.id}
                            className={`${styles.aba} ${aba === a.id ? styles.ativa : ""}`}
                            onClick={() => { setErro(""); setAba(a.id); }}
                        >
                            {a.rotulo}
                        </button>
                    ))}
                </div>

                <div className={styles.conteudo}>
                    {erro && <p className={styles.erro} role="alert">{erro}</p>}

                    {carregando && !dados[aba] && <p className={styles.estado}>Carregando...</p>}

                    {aba === "resumo" && dados.resumo && (
                        <div className={styles.secao}>
                            <p className={styles.texto}>{dados.resumo.texto}</p>
                            <span className={styles.selo}>
                                {dados.resumo.geradoPorIa ? "Texto gerado por IA a partir dos totais abaixo." : "Texto padrão gerado a partir dos totais."}
                            </span>
                        </div>
                    )}

                    {aba === "fechamento" && dados.fechamento && <Fechamento r={dados.fechamento} />}
                    {aba === "estoque" && dados.estoque && <Estoque r={dados.estoque} />}
                    {aba === "ranking" && dados.ranking && <Ranking r={dados.ranking} />}
                </div>
            </div>
        </div>
    );
}

function Fechamento({ r }: { r: IResultadoFechamento }) {
    if (r.totaisPorTipo.length === 0) {
        return <p className={styles.estado}>Nenhum dado de fechamento para o período.</p>;
    }

    return (
        <>
            <div className={styles.totais}>
                <div className={styles.total}>Lançamentos sem nota<strong>{inteiro(r.lancamentosSemNota.length)}</strong></div>
                <div className={styles.total}>Notas sem lançamento<strong>{inteiro(r.notasSemLancamento.length)}</strong></div>
                <div className={styles.total}>Lançadas em outro mês<strong>{inteiro(r.lancadasEmOutroMes.length)}</strong></div>
                <div className={styles.total}>Maior valor não explicado<strong>{moeda(r.maiorNaoExplicado)}</strong></div>
            </div>

            <div className={styles.secao}>
                <h3>Totais por tipo de nota</h3>
                <table className={styles.tabela}>
                    <thead>
                    <tr>
                        <th>Tipo</th>
                        <th className={styles.num}>XML líquido</th>
                        <th className={styles.num}>ERP esperado</th>
                        <th className={styles.num}>ERP líquido</th>
                        <th className={styles.num}>Não explicado</th>
                    </tr>
                    </thead>
                    <tbody>
                    {r.totaisPorTipo.map((l) => (
                        <tr key={l.tipo}>
                            <td>{l.tipo}</td>
                            <td className={styles.num}>{moeda(l.xmlLiquido)}</td>
                            <td className={styles.num}>{moeda(l.erpEsperado)}</td>
                            <td className={styles.num}>{moeda(l.erpLiquido)}</td>
                            <td className={`${styles.num} ${l.naoExplicado !== 0 ? styles.destaque : ""}`}>
                                {moeda(l.naoExplicado)}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            <div className={styles.secao}>
                <h3>Por loja e mês</h3>
                <table className={styles.tabela}>
                    <thead>
                    <tr>
                        <th>Loja</th>
                        <th>Mês</th>
                        <th>Tipo</th>
                        <th className={styles.num}>XML líquido</th>
                        <th className={styles.num}>ERP líquido</th>
                        <th className={styles.num}>Não explicado</th>
                    </tr>
                    </thead>
                    <tbody>
                    {r.linhas.map((l) => (
                        <tr key={`${l.lojaId}-${l.competencia}-${l.tipo}`}>
                            <td>{l.loja}</td>
                            <td>{l.competencia}</td>
                            <td>{l.tipo}</td>
                            <td className={styles.num}>{moeda(l.xmlLiquido)}</td>
                            <td className={styles.num}>{moeda(l.erpLiquido)}</td>
                            <td className={`${styles.num} ${l.naoExplicado !== 0 ? styles.destaque : ""}`}>
                                {moeda(l.naoExplicado)}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}

function Estoque({ r }: { r: IResultadoEstoque }) {
    if (r.porLoja.length === 0) {
        return <p className={styles.estado}>Nenhum dado de estoque até {r.ate || "o período informado"}.</p>;
    }

    return (
        <>
            <div className={styles.totais}>
                <div className={styles.total}>Posição até<strong>{r.ate}</strong></div>
                <div className={styles.total}>Itens sem produto no catálogo<strong>{inteiro(r.itensSemProduto)}</strong></div>
                <div className={styles.total}>Itens sem conversão de unidade<strong>{inteiro(r.itensSemConversaoDeUnidade)}</strong></div>
            </div>

            <div className={styles.secao}>
                <h3>Por loja</h3>
                <table className={styles.tabela}>
                    <thead>
                    <tr>
                        <th>Loja</th>
                        <th className={styles.num}>Produtos</th>
                        <th className={styles.num}>Com diferença</th>
                        <th className={styles.num}>Valor da diferença</th>
                        <th className={styles.num}>Negativos no ERP</th>
                        <th className={styles.num}>Negativos pelas notas</th>
                    </tr>
                    </thead>
                    <tbody>
                    {r.porLoja.map((l) => (
                        <tr key={l.lojaId}>
                            <td>{l.loja}</td>
                            <td className={styles.num}>{inteiro(l.produtos)}</td>
                            <td className={styles.num}>{inteiro(l.comDiferenca)}</td>
                            <td className={styles.num}>{moeda(l.valorEmModulo)}</td>
                            <td className={`${styles.num} ${l.negativosNoErp > 0 ? styles.destaque : ""}`}>{inteiro(l.negativosNoErp)}</td>
                            <td className={`${styles.num} ${l.negativosPelasNotas > 0 ? styles.destaque : ""}`}>{inteiro(l.negativosPelasNotas)}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {r.porCausa.length > 0 && (
                <div className={styles.secao}>
                    <h3>Causas da diferença</h3>
                    <table className={styles.tabela}>
                        <thead>
                        <tr>
                            <th>Causa</th>
                            <th className={styles.num}>Ocorrências</th>
                            <th className={styles.num}>Unidades (líquidas)</th>
                            <th className={styles.num}>Valor</th>
                        </tr>
                        </thead>
                        <tbody>
                        {r.porCausa.map((c) => (
                            <tr key={c.causa}>
                                <td>{nomeCausa(c.causa)}</td>
                                <td className={styles.num}>{inteiro(c.ocorrencias)}</td>
                                <td className={styles.num}>{inteiro(c.unidadesLiquidas)}</td>
                                <td className={styles.num}>{moeda(c.valorEmModulo)}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
}

function TabelaRanking({ titulo, itens }: { titulo: string; itens: IItemRanking[] }) {
    if (itens.length === 0) return null;

    return (
        <div className={styles.secao}>
            <h3>{titulo}</h3>
            <table className={styles.tabela}>
                <thead>
                <tr>
                    <th></th>
                    <th className={styles.num}>Ocorrências</th>
                    <th className={styles.num}>Em perda</th>
                    <th className={styles.num}>Em exposição</th>
                </tr>
                </thead>
                <tbody>
                {itens.slice(0, 5).map((i) => (
                    <tr key={i.chave || i.rotulo}>
                        <td>{i.rotulo}</td>
                        <td className={styles.num}>{inteiro(i.ocorrencias)}</td>
                        <td className={styles.num}>{moeda(i.valorEmPerda)}</td>
                        <td className={styles.num}>{moeda(i.valorEmExposicao)}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}

function Ranking({ r }: { r: IResultadoRanking }) {
    if (r.totalOcorrencias === 0) {
        return <p className={styles.estado}>Nenhuma ocorrência no período.</p>;
    }

    return (
        <>
            <div className={styles.totais}>
                <div className={styles.total}>Ocorrências<strong>{inteiro(r.totalOcorrencias)}</strong></div>
                <div className={styles.total}>Total em perda<strong>{moeda(r.totalEmPerda)}</strong></div>
                <div className={styles.total}>Total em exposição<strong>{moeda(r.totalEmExposicao)}</strong></div>
            </div>

            <TabelaRanking titulo="Por loja" itens={r.porLoja} />
            <TabelaRanking titulo="Por fornecedor" itens={r.porFornecedor} />
            <TabelaRanking titulo="Por mês" itens={r.porMes} />
            <TabelaRanking titulo="Por tipo de problema" itens={r.porTipo} />
        </>
    );
}
