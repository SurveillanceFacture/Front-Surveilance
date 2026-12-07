"use client";

import { useState } from "react";
import type { ChangeEvent, DragEvent } from "react";
import DefaultLayout from "@/components/layout/DefaultLayout";
import styles from "./upload.module.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faFileArrowUp,
    faFile,
    faTrash,
    faBuilding,
    faCircleCheck,
    faTriangleExclamation,
    faCircleXmark,
    faClone,
    faClockRotateLeft,
    faListCheck,
    faFileLines,
    faBan
} from "@fortawesome/free-solid-svg-icons";
import IdentificacaoLoja from "@/components/layout/IdentificacaoLoja";
import { useAnalise } from "@/hooks/useAnalise";

const tipologias = [
    "NF-e • Mod 55",
    "CT-e • Mod 57",
    "MDF-e • Mod 58",
    "NFS-e Municipal",
    "SPED Fiscal / EFD",
    "Outros / Genérico"
];

type Tom = "sucesso" | "alerta" | "erro" | "neutro";

const obterTom = (situacao: string): Tom => {
    const s = (situacao || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    if (s.includes("recus") || s.includes("erro") || s.includes("invalid") || s.includes("nao conforme")) return "erro";
    if (s.includes("diverg")) return "alerta";
    if (s.includes("conforme")) return "sucesso";
    return "neutro";
};

export default function Upload() {

    const [tipologiaSelecionada, setTipologiaSelecionada] = useState("");
    const [arquivos, setArquivos] = useState<File[]>([]);
    const [arrastando, setArrastando] = useState(false);
    const [erro, setErro] = useState("");
    const [mensagem, setMensagem] = useState("");

    const { resultado, carregando, erroAnalise, analisar, limparResultado } = useAnalise();

    const validarArquivos = async (lista: FileList | File[]) => {

        setErro("");
        setMensagem("");
        setArquivos([]);
        limparResultado();

        if (!tipologiaSelecionada) {
            setErro("Selecione uma tipologia fiscal antes de escolher os arquivos.");
            return;
        }

        const selecionados = Array.from(lista);

        if (selecionados.length === 0) {
            setErro("Selecione pelo menos um arquivo.");
            return;
        }

        const validos: File[] = [];
        const invalidos: string[] = [];

        for (const file of selecionados) {

            if (!file.name.toLowerCase().endsWith(".xml")) {
                invalidos.push(`${file.name}: extensão inválida.`);
                continue;
            }

            try {
                const conteudo = await file.text();
                const parser = new DOMParser();
                const documento = parser.parseFromString(conteudo, "application/xml");

                const possuiErro =
                    documento.getElementsByTagName("parsererror").length > 0;

                if (possuiErro || !documento.documentElement) {
                    invalidos.push(`${file.name}: XML inválido.`);
                    continue;
                }

                validos.push(file);

            } catch {
                invalidos.push(`${file.name}: não foi possível ler o arquivo.`);
            }
        }

        setArquivos(validos);

        if (invalidos.length > 0) {
            setErro(invalidos.join(" "));
        }

        if (validos.length > 0) {
            setMensagem(`${validos.length} arquivo(s) XML válido(s) pronto(s) para análise.`);
        }
    };

    const selecionarArquivo = (e: ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;

        if (files && files.length > 0) {
            void validarArquivos(files);
        }

        e.target.value = "";
    };

    const arrastarArquivo = (e: DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        setArrastando(true);
    };

    const sairDaArea = (e: DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        setArrastando(false);
    };

    const soltarArquivo = (e: DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        setArrastando(false);

        const files = e.dataTransfer.files;

        if (files.length > 0) {
            void validarArquivos(files);
        }
    };

    const removerArquivo = (index: number) => {
        setArquivos(atual => atual.filter((_, i) => i !== index));
        setErro("");
        setMensagem("");
        limparResultado();
    };

    const formatarTamanho = (bytes: number) => {
        if (bytes < 1024) {
            return `${bytes} bytes`;
        }

        return `${(bytes / 1024).toFixed(2)} KB`;
    };

    const enviarParaAnalise = async () => {
        if (arquivos.length === 0) {
            setErro("Selecione pelo menos um arquivo XML válido.");
            return;
        }

        setErro("");
        setMensagem("");

        const dados = await analisar(arquivos);

        if (dados) {
            setArquivos([]);
        }
    };

    return (
        <DefaultLayout>

            <main className={styles.main}>

                <header className={styles.topoDaTela}>

                    <h1 className={styles.titulo}>
                        Upload de arquivos XML
                    </h1>

                    <div className={styles.espacoSubtitulo}>
                        <FontAwesomeIcon icon={faBuilding} />
                        <IdentificacaoLoja />
                    </div>

                </header>

                <section className={styles.espacoParaUpload}>

                    <div className={styles.topoEspaco}>

                        <FontAwesomeIcon
                            icon={faFileArrowUp}
                            className={styles.iconeUpload}
                        />

                        <div className={styles.informacoes}>

                            <h3 className={styles.tituloInfo}>
                                Upload Exclusivo de Arquivos
                            </h3>

                            <p className={styles.subtituloInfo}>
                                Recepção direta para motor de conferência
                                fiscal sintática e semântica
                            </p>

                        </div>

                    </div>

                    <section className={styles.selecaoTipologia}>

                        <div className={styles.tituloTipologia}>

                            <span className={styles.numeroindicativo}>
                                1
                            </span>

                            <h3 className={styles.txtindicativo}>
                                Selecione a Tipologia Fiscal:
                            </h3>

                        </div>

                        <div className={styles.listaTipologias}>

                            {tipologias.map((tipologia) => (

                                <button
                                    type="button"
                                    key={tipologia}
                                    onClick={() => {
                                        setTipologiaSelecionada(tipologia);
                                        setArquivos([]);
                                        setMensagem("");
                                        setErro("");
                                        limparResultado();
                                    }}
                                    className={
                                        tipologiaSelecionada === tipologia
                                            ? styles.botaoSelecionado
                                            : styles.botaoTipologia
                                    }
                                    aria-pressed={tipologiaSelecionada === tipologia}
                                >
                                    {tipologia}
                                </button>

                            ))}

                        </div>

                    </section>

                    {tipologiaSelecionada && (

                        <p className={styles.tipologiaEscolhida}>
                            Tipologia selecionada:{" "}
                            <strong>{tipologiaSelecionada}</strong>
                        </p>

                    )}

                    <label
                        className={`${styles.upload} ${arrastando ? styles.arrastando : ""}`}
                        onDragOver={arrastarArquivo}
                        onDragLeave={sairDaArea}
                        onDrop={soltarArquivo}
                    >

                        <FontAwesomeIcon icon={faFile} />

                        <strong>
                            Arraste e solte os arquivos XML aqui ou
                            <span> clique para selecionar</span>
                        </strong>

                        <p>
                            Selecione um ou vários arquivos XML para validação local.
                        </p>

                        <input
                            type="file"
                            accept=".xml,application/xml,text/xml"
                            multiple
                            hidden
                            onChange={selecionarArquivo}
                        />

                    </label>

                    {(erro || erroAnalise) && (

                        <div className={styles.mensagemErro}>
                            {erro || erroAnalise}
                        </div>

                    )}

                    {arquivos.length > 0 && (

                        <div className={styles.listaArquivos}>

                            <h3>
                                Arquivos selecionados ({arquivos.length})
                            </h3>

                            {arquivos.map((arquivo, index) => (

                                <div
                                    className={styles.arquivoSelecionado}
                                    key={`${arquivo.name}-${index}`}
                                >

                                    <div className={styles.informacoesArquivo}>

                                        <FontAwesomeIcon icon={faFile} />

                                        <div>

                                            <strong>
                                                {arquivo.name}
                                            </strong>

                                            <span>
                                                {formatarTamanho(arquivo.size)}
                                            </span>

                                        </div>

                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => removerArquivo(index)}
                                        className={styles.botaoRemover}
                                        aria-label={`Remover ${arquivo.name}`}
                                    >
                                        <FontAwesomeIcon icon={faTrash} />
                                    </button>

                                </div>

                            ))}

                            <button
                                type="button"
                                onClick={enviarParaAnalise}
                                disabled={carregando}
                                className={styles.botaoEnviar}
                            >
                                {carregando ? "Analisando..." : "Enviar para análise"}
                            </button>

                        </div>

                    )}

                    {mensagem && (

                        <div className={styles.mensagemSucesso}>
                            {mensagem}
                        </div>

                    )}

                    {resultado && (

                        <div className={styles.resultado}>

                            <h3 className={styles.tituloResultado}>
                                <FontAwesomeIcon icon={faListCheck} />
                                Resultado da análise
                            </h3>

                            <div className={styles.resumoAnalise}>
                                {[
                                    { rotulo: "Total", valor: resultado.totalArquivos, icone: faFileLines, tom: "neutro" },
                                    { rotulo: "Conformes", valor: resultado.conformes, icone: faCircleCheck, tom: "sucesso" },
                                    { rotulo: "Com divergências", valor: resultado.comDivergencias, icone: faTriangleExclamation, tom: "alerta" },
                                    { rotulo: "Recusados", valor: resultado.recusados, icone: faCircleXmark, tom: "erro" },
                                    { rotulo: "Duplicados", valor: resultado.duplicados, icone: faClone, tom: "neutro" },
                                    { rotulo: "Já analisadas", valor: resultado.jaAnalisadas, icone: faClockRotateLeft, tom: "neutro" },
                                    { rotulo: "Eventos registrados", valor: resultado.eventosRegistrados, icone: faListCheck, tom: "neutro" },
                                    { rotulo: "Ignorados", valor: resultado.ignorados, icone: faBan, tom: "neutro" },
                                ].map((card) => (
                                    <div
                                        key={card.rotulo}
                                        className={`${styles.cardResumo} ${styles[`tom_${card.tom}`]}`}
                                    >
                                        <FontAwesomeIcon icon={card.icone} className={styles.iconeCard} />
                                        <span className={styles.valorCard}>{card.valor}</span>
                                        <span className={styles.rotuloCard}>{card.rotulo}</span>
                                    </div>
                                ))}
                            </div>

                            <div className={styles.listaResultados}>

                                {resultado.arquivos.map((item, index) => {

                                    const tom = obterTom(item.situacao);

                                    return (
                                        <article
                                            className={`${styles.itemResultado} ${styles[`borda_${tom}`]}`}
                                            key={`${item.arquivo}-${index}`}
                                        >

                                            <div className={styles.itemTopo}>
                                                <div className={styles.itemNome}>
                                                    <FontAwesomeIcon icon={faFile} />
                                                    <strong>{item.arquivo}</strong>
                                                </div>

                                                <span className={`${styles.badge} ${styles[`tom_${tom}`]}`}>
                                                    {item.situacao}
                                                </span>
                                            </div>

                                            {(item.numeroNota || item.lojaRazaoSocial || item.totalDivergencias > 0) && (
                                                <div className={styles.itemDetalhes}>
                                                    {item.numeroNota && (
                                                        <div className={styles.campo}>
                                                            <span className={styles.campoRotulo}>Nota</span>
                                                            <span className={styles.campoValor}>{item.numeroNota}</span>
                                                        </div>
                                                    )}

                                                    {item.lojaRazaoSocial && (
                                                        <div className={styles.campo}>
                                                            <span className={styles.campoRotulo}>Loja</span>
                                                            <span className={styles.campoValor}>{item.lojaRazaoSocial}</span>
                                                        </div>
                                                    )}

                                                    {item.totalDivergencias > 0 && (
                                                        <div className={styles.campo}>
                                                            <span className={styles.campoRotulo}>Divergências</span>
                                                            <span className={styles.campoValor}>{item.totalDivergencias}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            {item.chaveAcesso && (
                                                <div className={styles.campo}>
                                                    <span className={styles.campoRotulo}>Chave de acesso</span>
                                                    <code className={styles.chave}>{item.chaveAcesso}</code>
                                                </div>
                                            )}

                                            {item.motivo && (
                                                <p className={styles.motivo}>
                                                    <strong>Motivo:</strong> {item.motivo}
                                                </p>
                                            )}

                                            {item.resumo && (
                                                <p className={styles.resumoItem}>{item.resumo}</p>
                                            )}

                                        </article>
                                    );
                                })}

                            </div>

                        </div>

                    )}

                </section>

            </main>

        </DefaultLayout>
    );
}
