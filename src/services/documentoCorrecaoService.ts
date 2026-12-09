
import JSZip from "jszip";
import { XMLParser, XMLValidator } from "fast-xml-parser";

import type {
    NotaFiscal,
    ItemNotaFiscal,
} from "@/interfaces/IDiagnostico";

interface DocumentoExtraido {
    arquivo: string;
    notaFiscal: NotaFiscal;
}

interface ResultadoLeitura {
    documentos: DocumentoExtraido[];
    erros: string[];
}

type ObjetoXml = Record<string, unknown>;

const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
    parseTagValue: true,
    trimValues: true,
    removeNSPrefix: true,
    isArray: (name) => name.split(":").pop() === "det",
});

function objeto(valor: unknown): ObjetoXml {
    if (valor && typeof valor === "object" && !Array.isArray(valor)) {
        return valor as ObjetoXml;
    }

    return {};
}

function lista(valor: unknown): unknown[] {
    if (valor === null || valor === undefined) return [];
    return Array.isArray(valor) ? valor : [valor];
}

function texto(valor: unknown): string {
    if (valor === null || valor === undefined) return "";
    return String(valor).trim();
}

function numero(valor: unknown): number {
    const convertido = Number(texto(valor).replace(",", "."));
    return Number.isFinite(convertido) ? convertido : 0;
}

function somenteDigitos(valor: unknown): string {
    return texto(valor).replace(/\D/g, "");
}


function converterNotaFiscal(conteudo: string): NotaFiscal {
    const validacao = XMLValidator.validate(conteudo);

    if (validacao !== true) {
        throw new Error("O XML possui uma estrutura inválida.");
    }

    const xml = objeto(parser.parse(conteudo));

    // Aceita XML com nfeProc, NFe diretamente ou raiz nfe.
    const nfeProc = objeto(xml.nfeProc);

    const nfe = objeto(
        nfeProc.NFe ??
        xml.NFe ??
        xml.nfe
    );

    const infNFe = objeto(nfe.infNFe);

    if (!Object.keys(infNFe).length) {
        throw new Error(
            "Não foi encontrada a estrutura infNFe da NF-e."
        );
    }

    const ide = objeto(infNFe.ide);
    const emit = objeto(infNFe.emit);
    const dest = objeto(infNFe.dest);
    const total = objeto(infNFe.total);
    const icmsTot = objeto(total.ICMSTot);

    // O protocolo é opcional em XMLs de teste.
    const protNFe = objeto(nfeProc.protNFe);
    const infProt = objeto(protNFe.infProt);

    const identificador = texto(infNFe["@_Id"]);

    const chaveAcesso =
        texto(infProt.chNFe) ||
        identificador.replace(/^NFe/, "");

    if (!chaveAcesso) {
        throw new Error(
            "A chave de acesso não foi encontrada no XML."
        );
    }

    const itensXml = lista(infNFe.det);

    if (itensXml.length === 0) {
        throw new Error("A NF-e não possui itens.");
    }

    const itens: ItemNotaFiscal[] = itensXml.map(
        (itemXml, indice) => {
            const item = objeto(itemXml);
            const produto = objeto(item.prod);

            const numeroItem =
                numero(item["@_nItem"]) || indice + 1;

            const codigoEan =
                texto(produto.cEANTrib) ||
                texto(produto.cEAN);

            return {
                numero_item: numeroItem,
                codigo_produto: texto(produto.cProd),
                ean: codigoEan,
                ncm: texto(produto.NCM),
                cfop: texto(produto.CFOP),
                descricao: texto(produto.xProd),
                unidade:
                    texto(produto.uCom) ||
                    texto(produto.uTrib),
                quantidade:
                    numero(produto.qCom) ||
                    numero(produto.qTrib),
                valor_unitario:
                    numero(produto.vUnCom) ||
                    numero(produto.vUnTrib),
                valor_total: numero(produto.vProd),
            };
        }
    );

    const cnpjEmitente = somenteDigitos(emit.CNPJ);

    const cnpjDestinatario =
        somenteDigitos(dest.CNPJ) ||
        somenteDigitos(dest.CPF);

    const dataEmissao =
        texto(ide.dhEmi) ||
        texto(ide.dEmi);

    const numeroNota = numero(ide.nNF);
    const serie = numero(ide.serie);

    if (!cnpjEmitente || !cnpjDestinatario) {
        throw new Error(
            "Não foi possível identificar emitente e destinatário."
        );
    }

    if (!numeroNota || !serie || !dataEmissao) {
        throw new Error(
            "Os dados de identificação da NF-e estão incompletos."
        );
    }

    return {
        chave_acesso: chaveAcesso,
        numero_nota: numeroNota,
        serie,
        data_emissao: dataEmissao,
        cnpj_emitente: cnpjEmitente,
        nome_emitente: texto(emit.xNome) || null,
        cnpj_destinatario: cnpjDestinatario,
        modelo: numero(ide.mod) || null,
        valor_total: numero(icmsTot.vNF),
        itens,
    };
}


async function lerXml(
    conteudo: string,
    nomeArquivo: string
): Promise<DocumentoExtraido> {
    const notaFiscal = converterNotaFiscal(conteudo);

    return {
        arquivo: nomeArquivo,
        notaFiscal,
    };
}

export const documentoCorrecaoService = {
    async lerArquivos(arquivos: File[]): Promise<ResultadoLeitura> {
        const documentos: DocumentoExtraido[] = [];
        const erros: string[] = [];

        for (const arquivo of arquivos) {
            try {
                const extensao = arquivo.name.split(".").pop()?.toLowerCase();

                if (extensao === "xml") {
                    const conteudo = await arquivo.text();

                    documentos.push(
                        await lerXml(conteudo, arquivo.name)
                    );

                    continue;
                }

                if (extensao === "zip") {
                    const zip = await JSZip.loadAsync(arquivo);

                    const entradas = Object.values(zip.files).filter(
                        (entrada) =>
                            !entrada.dir &&
                            entrada.name.toLowerCase().endsWith(".xml")
                    );

                    if (entradas.length === 0) {
                        erros.push(
                            `${arquivo.name}: nenhum XML foi encontrado dentro do ZIP.`
                        );

                        continue;
                    }

                    for (const entrada of entradas) {
                        try {

                            const conteudo = await entrada.async("string");

                            documentos.push(
                                await lerXml(
                                    conteudo,
                                    `${arquivo.name}/${entrada.name}`
                                )
                            );
                        } catch (erro) {
                            const mensagem =
                                erro instanceof Error
                                    ? erro.message
                                    : "Erro desconhecido.";

                            erros.push(
                                `${arquivo.name}/${entrada.name}: ${mensagem}`
                            );
                        }
                    }

                    continue;
                }

                erros.push(
                    `${arquivo.name}: formato não suportado.`
                );
            } catch (erro) {
                const mensagem =
                    erro instanceof Error
                        ? erro.message
                        : "Erro desconhecido.";

                erros.push(`${arquivo.name}: ${mensagem}`);
            }
        }

        return {
            documentos,
            erros,
        };
    },
};
