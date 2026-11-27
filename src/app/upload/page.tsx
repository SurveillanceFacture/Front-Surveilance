
"use client";

import { useState } from "react";
import type { ChangeEvent, DragEvent } from "react";
import DefaultLayout from "@/components/layout/DefaultLayout";
import styles from "./upload.module.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFileArrowUp, faFile, faTrash, faBuilding } from "@fortawesome/free-solid-svg-icons";
import IdentificacaoLoja from "@/components/layout/IdentificacaoLoja";

const tipologias = [
    "NF-e • Mod 55",
    "CT-e • Mod 57",
    "MDF-e • Mod 58",
    "NFS-e Municipal",
    "SPED Fiscal / EFD",
    "Outros / Genérico"
];

export default function Upload() {

    const [tipologiaSelecionada, setTipologiaSelecionada] = useState("");
    const [arquivos, setArquivos] = useState<File[]>([]);
    const [arrastando, setArrastando] = useState(false);
    const [erro, setErro] = useState("");
    const [mensagem, setMensagem] = useState("");

    // Validação dos arquivos XML
    const validarArquivos = async (lista: FileList | File[]) => {

        setErro("");
        setMensagem("");
        setArquivos([]);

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

            // Verifica a extensão
            if (!file.name.toLowerCase().endsWith(".xml")) {
                invalidos.push(`${file.name}: extensão inválida.`);
                continue;
            }

            try {

                // Lê o conteúdo do arquivo
                const conteudo = await file.text();

                // Analisa a estrutura XML
                const parser = new DOMParser();

                const documento = parser.parseFromString(
                    conteudo,
                    "application/xml"
                );

                // Verifica erros de estrutura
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
            setMensagem(
                `${validos.length} arquivo(s) XML baixado(s) e enviado para comparação.`
            );
        }
    };

    // Seleção pelo explorador de arquivos
    const selecionarArquivo = (e: ChangeEvent<HTMLInputElement>) => {

        const files = e.target.files;

        if (files && files.length > 0) {
            void validarArquivos(files);
        }

        // Permite selecionar novamente os mesmos arquivos
        e.target.value = "";
    };

    // Arrastar arquivos para a área
    const arrastarArquivo = (e: DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        setArrastando(true);
    };

    // Sair da área de upload
    const sairDaArea = (e: DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        setArrastando(false);
    };

    // Soltar múltiplos arquivos
    const soltarArquivo = (e: DragEvent<HTMLLabelElement>) => {

        e.preventDefault();
        setArrastando(false);

        const files = e.dataTransfer.files;

        if (files.length > 0) {
            void validarArquivos(files);
        }
    };

    // Remover arquivo individualmente
    const removerArquivo = (index: number) => {

        setArquivos(atual => atual.filter((_, i) => i !== index)
        );

        setErro("");
        setMensagem("");
    };

    // Formatar tamanho do arquivo
    const formatarTamanho = (bytes: number) => {

        if (bytes < 1024) {
            return `${bytes} bytes`;
        }

        return `${(bytes / 1024).toFixed(2)} KB`;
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
                                    }}
                                    className={
                                        tipologiaSelecionada === tipologia
                                            ? styles.botaoSelecionado
                                            : styles.botaoTipologia
                                    }
                                    aria-pressed={
                                        tipologiaSelecionada === tipologia
                                    }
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


                    {erro && (

                        <div className={styles.mensagemErro}>
                            {erro}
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

                        </div>

                    )}

                    {mensagem && (

                        <div className={styles.mensagemSucesso}>
                            {mensagem}
                        </div>

                    )}

                </section>

            </main>

        </DefaultLayout>
    );
}
