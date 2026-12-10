
"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent, DragEvent } from "react";

import DefaultLayout from "@/components/layout/DefaultLayout";
import IdentificacaoLoja from "@/components/layout/IdentificacaoLoja";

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

import { useAnalise } from "@/hooks/useAnalise";
import { useUser } from "@/contexts/UserContext";
import { useCorrecao } from "@/contexts/CorrecaoContext";

import { documentoCorrecaoService } from "@/services/documentoCorrecaoService";
import { api } from "@/services/api";
import { definirMetaEmpresa } from "@/services/empresaService";

const tipologias = [
    "NF-e • Mod 55",
    "CT-e • Mod 57",
    "MDF-e • Mod 58",
    "NFS-e Municipal",
    "SPED Fiscal / EFD",
    "Outros / Genérico"
];

type Tom = "sucesso" | "alerta" | "erro" | "neutro";

type GestaoDadosProps = {
    somenteLeitura: boolean;
    somenteMeta?: boolean;
    ocultarMeta?: boolean;
};

type TipoArquivo = "estoque" | "erp" | "catalogo";

// Monta a mensagem de confirmação a partir do resumo que o back devolve em cada upload.
const resumoEnvio = (
    tipo: TipoArquivo,
    nomeArquivo: string,
    r: any
): string => {
    if (!r) return `${nomeArquivo} enviado.`;

    if (tipo === "erp") {
        const partes = [
            `${nomeArquivo} enviado`,
            r.competencia ? `competência ${r.competencia}` : null,
            typeof r.totalLancamentos === "number" ? `${r.totalLancamentos} lançamentos` : null,
            r.substituiuArquivoAnterior ? "substituiu o arquivo anterior" : null,
            r.idsRepetidos ? `${r.idsRepetidos} IDs repetidos` : null,
        ];
        return partes.filter(Boolean).join(" • ") + ".";
    }

    if (tipo === "estoque") {
        const partes = [
            `${nomeArquivo} enviado`,
            typeof r.totalItens === "number" ? `${r.totalItens} itens` : null,
            typeof r.totalLojas === "number" ? `${r.totalLojas} loja(s)` : null,
            r.dataReferencia ? `referência ${r.dataReferencia}` : null,
        ];
        return partes.filter(Boolean).join(" • ") + ".";
    }

    const partes = [
        `${nomeArquivo} enviado`,
        typeof r.totalProdutos === "number" ? `${r.totalProdutos} produtos` : null,
        r.semEan ? `${r.semEan} sem EAN` : null,
        r.produtosSemCusto ? `${r.produtosSemCusto} sem custo` : null,
        r.eansRepetidos ? `${r.eansRepetidos} EANs repetidos` : null,
    ];
    return partes.filter(Boolean).join(" • ") + ".";
};

const obterTom = (situacao: string): Tom => {
    const s = (situacao || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    if (
        s.includes("recus") ||
        s.includes("erro") ||
        s.includes("invalid") ||
        s.includes("nao conforme")
    ) {
        return "erro";
    }

    if (s.includes("diverg")) return "alerta";
    if (s.includes("conforme")) return "sucesso";

    return "neutro";
};

export default function Upload() {
    const { user } = useUser();

    const perfil = (user?.role ?? "")
        .trim()
        .toLowerCase();

    if (perfil === "auditor") {
        return <UploadAuditor />;
    }

    if (perfil === "gerente") {
        return (
            <GestaoDadosGerente
                somenteLeitura={false}
                somenteMeta
            />
        );
    }

    if (perfil === "administrador") {
        return (
            <GestaoDadosGerente
                somenteLeitura
            />
        );
    }

    return (
        <DefaultLayout>
            <main className={styles.main}>
                <CabecalhoUpload />

                <div className={styles.avisoSomenteLeitura}>
                    Seu perfil não possui permissões para acessar
                    as ações desta tela.
                </div>
            </main>
        </DefaultLayout>
    );
}

/* =========================================================
   CABEÇALHO
========================================================= */

function CabecalhoUpload() {
    return (
        <header className={styles.topoDaTela}>
            <h1 className={styles.titulo}>
                Upload dos arquivos da loja
            </h1>

            <div className={styles.espacoSubtitulo}>
                <FontAwesomeIcon icon={faBuilding} />
                <IdentificacaoLoja />
            </div>
        </header>
    );
}

/* =========================================================
   TELAS PRINCIPAIS
========================================================= */

function UploadAuditor() {
    return (
        <DefaultLayout>
            <main className={styles.main}>
                <CabecalhoUpload />

                <SecaoXml />

                <SecaoGestao
                    somenteLeitura={false}
                    ocultarMeta
                />
            </main>
        </DefaultLayout>
    );
}

function GestaoDadosGerente({
                                somenteLeitura,
                                somenteMeta = false
                            }: GestaoDadosProps) {
    return (
        <DefaultLayout>
            <main className={styles.main}>
                <CabecalhoUpload />

                <SecaoGestao
                    somenteLeitura={somenteLeitura}
                    somenteMeta={somenteMeta}
                />
            </main>
        </DefaultLayout>
    );
}

/* =========================================================
   GESTÃO DE DADOS
========================================================= */

function SecaoGestao({
                         somenteLeitura,
                         somenteMeta = false,
                         ocultarMeta = false
                     }: GestaoDadosProps) {
    const [arquivos, setArquivos] = useState<
        Record<TipoArquivo, File | null>
    >({
        estoque: null,
        erp: null,
        catalogo: null
    });

    const [aviso, setAviso] = useState("");
    const [enviando, setEnviando] = useState(false);

    const { lojaSelecionada } = useUser();
    const { salvarErp } = useCorrecao();

    const lojaId = lojaSelecionada?.lojaId;
    const metaCadastrada = lojaSelecionada?.metaMensalNotas;

// A meta fica associada à loja: ao trocar de loja, o campo esvazia sozinho.
    const [metaLoja, setMetaLoja] = useState({ lojaId, valor: "" });
    const meta = metaLoja.lojaId === lojaId ? metaLoja.valor : "";
    const setMeta = (valor: string) => setMetaLoja({ lojaId, valor });

// Mostra no campo a meta que já está cadastrada na loja (GET /lojas/{id}).
    useEffect(() => {
        if (ocultarMeta || lojaId === undefined) return;

        let ativo = true;

        const mostrar = (valor?: number | null) => {
            if (ativo) setMetaLoja({ lojaId, valor: valor?.toString() ?? "" });
        };

        api.get<{ metaMensalNotas: number | null }>(`lojas/${lojaId}`)
            .then(r => mostrar(r.data.metaMensalNotas))
            .catch(() => mostrar(metaCadastrada));

        return () => { ativo = false; };
    }, [lojaId, metaCadastrada, ocultarMeta]);

    async function executar<T>(
        acao: () => Promise<T>,
        ok: string | ((resposta: T) => string)
    ) {
        setEnviando(true);
        setAviso("");

        try {
            const resposta = await acao();
            setAviso(typeof ok === "function" ? ok(resposta) : ok);
        } catch (e: any) {
            setAviso(
                e.response?.data?.detail ||
                e.response?.data?.title ||
                "Falha no envio."
            );
        } finally {
            setEnviando(false);
        }
    }

    function enviar(tipo: TipoArquivo) {
        if (somenteLeitura || somenteMeta) return;

        const arquivo = arquivos[tipo];

        if (!arquivo) return;

        if (tipo === "catalogo" && !lojaSelecionada) {
            setAviso("Selecione uma loja no menu.");
            return;
        }

        const url =
            tipo === "erp"
                ? "erp"
                : tipo === "estoque"
                    ? "estoque-inicial"
                    : `lojas/${lojaSelecionada!.lojaId}/catalogo`;

        const dados = new FormData();
        dados.append("arquivo", arquivo);

        void executar(
            () => api.put(url, dados),
            (r) => resumoEnvio(tipo, arquivo.name, r.data)
        );
    }

    function salvarMeta() {
        if (somenteLeitura || ocultarMeta) return;

        if (!lojaSelecionada) {
            setAviso("Selecione uma loja no menu.");
            return;
        }

        if (!/^\d+$/.test(meta)) {
            setAviso("Informe a quantidade de notas.");
            return;
        }

        void executar(
            () => definirMetaEmpresa(lojaSelecionada.lojaId, Number(meta)),
            "Meta salva."
        );
    }

    const selecionarArquivo = async (
        tipo: TipoArquivo,
        arquivo: File | null
    ) => {
        if (somenteLeitura || somenteMeta) return;

        setAviso("");

        if (
            arquivo &&
            !arquivo.name.toLowerCase().endsWith(".json")
        ) {
            setAviso("Selecione um arquivo JSON válido.");
            return;
        }

        if (tipo === "erp" && arquivo) {
            if (!lojaSelecionada) {
                setAviso("Selecione uma loja no menu.");
                return;
            }

            try {
                const conteudo = await arquivo.text();
                const erp: unknown = JSON.parse(conteudo);

                if (
                    !erp ||
                    typeof erp !== "object" ||
                    Array.isArray(erp)
                ) {

                    throw new Error(
                        "O conteúdo do ERP precisa ser um objeto JSON."
                    );
                }

                salvarErp(
                    erp as Record<string, unknown>,
                    lojaSelecionada.lojaId
                );

                setArquivos(atual => ({
                    ...atual,
                    [tipo]: arquivo
                }));

                setAviso(
                    "ERP carregado e preservado para as correções."
                );
            } catch (erro) {
                setArquivos(atual => ({
                    ...atual,
                    [tipo]: null
                }));

                setAviso(
                    erro instanceof Error
                        ? erro.message
                        : "Não foi possível ler o JSON do ERP."
                );
            }

            return;
        }

        setArquivos(atual => ({
            ...atual,
            [tipo]: arquivo
        }));
    };

    const modulos: {
        id: TipoArquivo;
        titulo: string;
        descricao: string;
        detalhe: string;
        endpoint: string;
    }[] = [
        {
            id: "estoque",
            titulo: "Estoque inicial",
            descricao:
                "Envie o arquivo JSON com o estoque inicial da sua loja.",
            detalhe:
                "Base de estoque utilizada no início da conciliação.",
            endpoint: "PUT /estoque-inicial"
        },
        {
            id: "erp",
            titulo: "Dados do ERP",
            descricao:
                "Envie as movimentações de entrada e saída exportadas pelo ERP.",
            detalhe:
                "Arquivo de movimentações da competência.",
            endpoint: "PUT /erp"
        },
        {
            id: "catalogo",
            titulo: "Catálogo de produtos",
            descricao:
                "Envie o catálogo com os produtos, EANs e custos cadastrados.",
            detalhe:
                "Base de identificação e consulta dos produtos da loja.",
            endpoint: "PUT /lojas/{lojaId}/catalogo"
        }
    ];

    return (
        <section className={styles.painelGerente}>
            <div className={styles.cabecalhoGerente}>
                <div>
                    <span className={styles.tagGerente}>
                        ÁREA DE GESTÃO
                    </span>

                    <h2>
                        {somenteMeta
                            ? "Gerenciamento da meta"
                            : "Gerenciamento de informações"}
                    </h2>

                    <p>
                        {somenteMeta
                            ? "Defina e acompanhe a meta mensal de notas da sua loja."
                            : "Atualize e acompanhe os dados operacionais utilizados pelo Surveillance nas análises da sua loja."}
                    </p>

                    {somenteLeitura && (
                        <span className={styles.avisoSomenteLeitura}>
                            <FontAwesomeIcon icon={faBan} />
                            Perfil Administrador: as ações desta tela são
                            restritas. Uploads são exclusivos do Auditor
                            e a definição da meta é exclusiva do Gerente.
                        </span>
                    )}
                </div>

                <div className={styles.iconeCabecalhoGerente}>
                    <FontAwesomeIcon icon={faBuilding} />
                </div>
            </div>

            {!somenteMeta && (
                <>
                    <div className={styles.tituloSecaoGestao}>
                        <h2>Dados operacionais</h2>
                        <p>
                            Arquivos responsáveis por alimentar as informações
                            da loja.
                        </p>
                    </div>

                    <div className={styles.gridGestao}>
                        {modulos.map(modulo => (
                            <article
                                key={modulo.id}
                                className={`${styles.cardGestao} ${
                                    somenteLeitura
                                        ? styles.cardSomenteLeitura
                                        : ""
                                }`}
                            >
                                <div className={styles.topoCardGestao}>
                                    <div className={styles.iconeGestao}>
                                        <FontAwesomeIcon icon={faFileArrowUp} />
                                    </div>

                                    <span className={styles.tagArquivo}>
                                        JSON
                                    </span>
                                </div>

                                <h3>{modulo.titulo}</h3>

                                <p className={styles.descricaoGestao}>
                                    {modulo.descricao}
                                </p>

                                <span className={styles.detalheGestao}>
                                    {modulo.detalhe}
                                </span>

                                <label
                                    className={`${styles.seletorJson} ${
                                        somenteLeitura
                                            ? styles.seletorDesabilitado
                                            : ""
                                    }`}
                                >
                                    <FontAwesomeIcon icon={faFile} />

                                    {somenteLeitura
                                        ? "Somente visualização"
                                        : "Selecionar arquivo JSON"}

                                    <input
                                        type="file"
                                        accept=".json,application/json"
                                        hidden
                                        disabled={somenteLeitura}
                                        onChange={e => {
                                            void selecionarArquivo(
                                                modulo.id,
                                                e.target.files?.[0] ?? null
                                            );

                                            e.target.value = "";
                                        }}
                                    />
                                </label>

                                {arquivos[modulo.id] && (
                                    <div className={styles.arquivoGerente}>
                                        <FontAwesomeIcon icon={faFile} />

                                        <span title={arquivos[modulo.id]?.name}>
                                            {arquivos[modulo.id]?.name}
                                        </span>

                                        {!somenteLeitura && (
                                            <>
                                                <button
                                                    type="button"
                                                    disabled={enviando}
                                                    onClick={() =>
                                                        void selecionarArquivo(
                                                            modulo.id,
                                                            null
                                                        )
                                                    }
                                                    aria-label="Remover arquivo"
                                                >
                                                    <FontAwesomeIcon icon={faTrash} />
                                                </button>

                                                <button
                                                    type="button"
                                                    disabled={enviando}
                                                    onClick={() => enviar(modulo.id)}
                                                >
                                                    Enviar
                                                </button>
                                            </>
                                        )}
                                    </div>
                                )}
                            </article>
                        ))}
                    </div>
                </>
            )}

            {!ocultarMeta && (
                <section
                    className={`${styles.cardMeta} ${
                        somenteLeitura
                            ? styles.cardSomenteLeitura
                            : ""
                    }`}
                >
                    <div className={styles.iconeGestao}>
                        <FontAwesomeIcon icon={faListCheck} />
                    </div>

                    <div className={styles.conteudoMeta}>
                        <h3>Meta da loja</h3>

                        <p>
                            Defina ou acompanhe a meta utilizada
                            no monitoramento dos resultados.
                        </p>

                        <label htmlFor="metaLoja">
                            Notas por mês
                        </label>

                        <div className={styles.campoMeta}>
                            <input
                                id="metaLoja"
                                type="number"
                                min="0"
                                step="1"
                                placeholder="Ex.: 500"
                                value={meta}
                                disabled={somenteLeitura}
                                onChange={e => setMeta(e.target.value)}
                                className={styles.inputMeta}
                            />
                        </div>

                        {!somenteLeitura && (
                            <button
                                type="button"
                                className={styles.botaoSalvarMeta}
                                disabled={enviando}
                                onClick={salvarMeta}
                            >
                                {enviando ? "Salvando..." : "Salvar meta"}
                            </button>
                        )}

                    {aviso && <strong style={{color:"#0C3B2E"}} role="status">{aviso}</strong>}
                    </div>
                </section>
            )}


            <div className={styles.avisoIntegracao}>
                <FontAwesomeIcon icon={faFileLines} />

                <p>
                    {somenteLeitura
                        ? "Você está em modo de visualização. Uploads são exclusivos do Auditor e alterações na meta são exclusivas do Gerente."
                        : somenteMeta
                            ? "Você pode definir e atualizar a meta mensal da loja. Os uploads são exclusivos do Auditor."
                            : "Selecione o arquivo e clique em Enviar."}
                </p>
            </div>
        </section>
    );
}

/* =========================================================
   UPLOAD XML
========================================================= */

function SecaoXml() {
    const [tipologiaSelecionada, setTipologiaSelecionada] = useState("");
    const [arquivos, setArquivos] = useState<File[]>([]);
    const [arrastando, setArrastando] = useState(false);
    const [erro, setErro] = useState("");
    const [mensagem, setMensagem] = useState("");

    const { lojaSelecionada } = useUser();

    const {
        salvarDocumentos,
        limparDocumentos
    } = useCorrecao();

    const {
        resultado,
        carregando,
        erroAnalise,
        analisar,
        limparResultado
    } = useAnalise();

    const validarArquivos = async (
        lista: FileList | File[]
    ) => {
        setErro("");
        setMensagem("");
        setArquivos([]);
        limparResultado();
        limparDocumentos();

        if (!tipologiaSelecionada) {
            setErro(
                "Selecione uma tipologia fiscal antes de escolher os arquivos."
            );
            return;
        }

        if (!lojaSelecionada) {
            setErro(
                "Selecione uma loja no menu antes de carregar os documentos."
            );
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
            const nome = file.name.toLowerCase();

            if (nome.endsWith(".zip") || nome.endsWith(".xml")) {
                validos.push(file);
            } else {
                invalidos.push(
                    `${file.name}: extensão inválida.`
                );
            }
        }

        if (validos.length === 0) {
            setErro(invalidos.join(" "));
            return;
        }

        setArquivos(validos);

        const leitura =
            await documentoCorrecaoService.lerArquivos(validos);

        if (leitura.documentos.length > 0) {
            salvarDocumentos(
                leitura.documentos,
                lojaSelecionada.lojaId
            );
        }

        const mensagensErro = [
            ...invalidos,
            ...leitura.erros
        ];

        if (mensagensErro.length > 0) {
            setErro(mensagensErro.join(" "));
        }

        if (leitura.documentos.length > 0) {
            setMensagem(
                `${leitura.documentos.length} NF-e(s) extraída(s) e preservada(s) para as correções.`
            );
        } else {
            setMensagem(
                "Arquivos selecionados, mas nenhuma NF-e pôde ser preparada para correção."
            );
        }
    };

    const selecionarArquivo = (
        e: ChangeEvent<HTMLInputElement>
    ) => {
        const files = e.target.files;

        if (files && files.length > 0) {
            void validarArquivos(files);
        }

        e.target.value = "";
    };

    const arrastarArquivo = (
        e: DragEvent<HTMLLabelElement>
    ) => {
        e.preventDefault();
        setArrastando(true);
    };

    const sairDaArea = (
        e: DragEvent<HTMLLabelElement>
    ) => {
        e.preventDefault();
        setArrastando(false);
    };

    const soltarArquivo = (
        e: DragEvent<HTMLLabelElement>
    ) => {
        e.preventDefault();
        setArrastando(false);

        const files = e.dataTransfer.files;

        if (files.length > 0) {
            void validarArquivos(files);
        }
    };

    const removerArquivo = async (index: number) => {
        const restantes = arquivos.filter(
            (_, i) => i !== index
        );

        setArquivos(restantes);
        setErro("");
        setMensagem("");
        limparResultado();
        limparDocumentos();

        if (restantes.length === 0) return;

        if (!lojaSelecionada) return;

        const leitura =
            await documentoCorrecaoService.lerArquivos(restantes);

        if (leitura.documentos.length > 0) {
            salvarDocumentos(
                leitura.documentos,
                lojaSelecionada.lojaId
            );
        }

        if (leitura.erros.length > 0) {
            setErro(leitura.erros.join(" "));
        }

        setMensagem(
            `${leitura.documentos.length} NF-e(s) preservada(s).`
        );
    };

    const formatarTamanho = (bytes: number) => {
        if (bytes < 1024) {
            return `${bytes} bytes`;
        }

        return `${(bytes / 1024).toFixed(2)} KB`;
    };

    const enviarParaAnalise = async () => {
        if (arquivos.length === 0) {
            setErro(
                "Selecione pelo menos um arquivo XML válido."
            );
            return;
        }

        setErro("");
        setMensagem("");

        const dados = await analisar(arquivos);

        if (dados) {
            setMensagem("Arquivos enviados e análise concluída.");
            setArquivos([]);
        }
    };

    return (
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
                    {tipologias.map(tipologia => (
                        <button
                            type="button"
                            key={tipologia}
                            onClick={() => {
                                setTipologiaSelecionada(tipologia);
                                setArquivos([]);
                                setMensagem("");
                                setErro("");
                                limparResultado();
                                limparDocumentos();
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
                className={`${styles.upload} ${
                    arrastando ? styles.arrastando : ""
                }`}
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
                    Selecione um ou vários arquivos XML ou ZIP para validação local.
                </p>

                <input
                    type="file"
                    accept=".xml,.zip,application/xml,text/xml,application/zip"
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
                                    <strong>{arquivo.name}</strong>

                                    <span>
                                        {formatarTamanho(arquivo.size)}
                                    </span>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => void removerArquivo(index)}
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
                        {carregando
                            ? "Analisando..."
                            : "Enviar para análise"}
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
                            {
                                rotulo: "Total",
                                valor: resultado.totalArquivos,
                                icone: faFileLines,
                                tom: "neutro"
                            },
                            {
                                rotulo: "Conformes",
                                valor: resultado.conformes,
                                icone: faCircleCheck,
                                tom: "sucesso"
                            },
                            {
                                rotulo: "Com divergências",
                                valor: resultado.comDivergencias,
                                icone: faTriangleExclamation,
                                tom: "alerta"
                            },
                            {
                                rotulo: "Recusados",
                                valor: resultado.recusados,
                                icone: faCircleXmark,
                                tom: "erro"
                            },
                            {
                                rotulo: "Duplicados",
                                valor: resultado.duplicados,
                                icone: faClone,
                                tom: "neutro"
                            },
                            {
                                rotulo: "Já analisadas",
                                valor: resultado.jaAnalisadas,
                                icone: faClockRotateLeft,
                                tom: "neutro"
                            },
                            {
                                rotulo: "Eventos registrados",
                                valor: resultado.eventosRegistrados,
                                icone: faListCheck,
                                tom: "neutro"
                            },
                            {
                                rotulo: "Ignorados",
                                valor: resultado.ignorados,
                                icone: faBan,
                                tom: "neutro"
                            }
                        ].map(card => (
                            <div
                                key={card.rotulo}
                                className={`${styles.cardResumo} ${
                                    styles[`tom_${card.tom}`]
                                }`}
                            >
                                <FontAwesomeIcon
                                    icon={card.icone}
                                    className={styles.iconeCard}
                                />

                                <span className={styles.valorCard}>
                                    {card.valor}
                                </span>

                                <span className={styles.rotuloCard}>
                                    {card.rotulo}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className={styles.listaResultados}>
                        {resultado.arquivos.map((item, index) => {
                            const tom = obterTom(item.situacao);

                            return (
                                <article
                                    className={`${styles.itemResultado} ${
                                        styles[`borda_${tom}`]
                                    }`}
                                    key={`${item.arquivo}-${index}`}
                                >
                                    <div className={styles.itemTopo}>
                                        <div className={styles.itemNome}>
                                            <FontAwesomeIcon icon={faFile} />

                                            <strong>
                                                {item.arquivo}
                                            </strong>
                                        </div>

                                        <span
                                            className={`${styles.badge} ${
                                                styles[`tom_${tom}`]
                                            }`}
                                        >
                                            {item.situacao}
                                        </span>
                                    </div>

                                    {(item.numeroNota ||
                                        item.lojaRazaoSocial ||
                                        item.totalDivergencias > 0) && (
                                        <div className={styles.itemDetalhes}>
                                            {item.numeroNota && (
                                                <div className={styles.campo}>
                                                    <span className={styles.campoRotulo}>
                                                        Nota
                                                    </span>

                                                    <span className={styles.campoValor}>
                                                        {item.numeroNota}
                                                    </span>
                                                </div>
                                            )}

                                            {item.lojaRazaoSocial && (
                                                <div className={styles.campo}>
                                                    <span className={styles.campoRotulo}>
                                                        Loja
                                                    </span>

                                                    <span className={styles.campoValor}>
                                                        {item.lojaRazaoSocial}
                                                    </span>
                                                </div>
                                            )}

                                            {item.totalDivergencias > 0 && (
                                                <div className={styles.campo}>
                                                    <span className={styles.campoRotulo}>
                                                        Divergências
                                                    </span>

                                                    <span className={styles.campoValor}>
                                                        {item.totalDivergencias}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {item.chaveAcesso && (
                                        <div className={styles.campo}>
                                            <span className={styles.campoRotulo}>
                                                Chave de acesso
                                            </span>

                                            <code className={styles.chave}>
                                                {item.chaveAcesso}
                                            </code>
                                        </div>
                                    )}

                                    {item.motivo && (
                                        <p className={styles.motivo}>
                                            <strong>Motivo:</strong>{" "}
                                            {item.motivo}
                                        </p>
                                    )}

                                    {item.resumo && (
                                        <p className={styles.resumoItem}>
                                            {item.resumo}
                                        </p>
                                    )}
                                </article>
                            );
                        })}
                    </div>
                </div>
            )}
        </section>
    );
}
