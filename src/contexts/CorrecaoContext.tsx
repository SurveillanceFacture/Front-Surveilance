
"use client";

import {
    createContext,
    useContext,
    useState,
    type ReactNode,
} from "react";

import type { NotaFiscal } from "@/interfaces/IDiagnostico";

interface DocumentoCorrecao {
    arquivo: string;
    notaFiscal: NotaFiscal;
}

interface CorrecaoContextType {
    documentos: DocumentoCorrecao[];
    erpOriginal: Record<string, unknown> | null;
    lojaIdDocumentos: string | null;

    salvarDocumentos: (
        documentos: DocumentoCorrecao[],
        lojaId: string
    ) => void;

    salvarErp: (
        erp: Record<string, unknown>,
        lojaId: string
    ) => void;

    limparDocumentos: () => void;
}

const CorrecaoContext = createContext<CorrecaoContextType | undefined>(
    undefined
);

export function CorrecaoProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [documentos, setDocumentos] = useState<DocumentoCorrecao[]>([]);
    const [erpOriginal, setErpOriginal] =
        useState<Record<string, unknown> | null>(null);
    const [lojaIdDocumentos, setLojaIdDocumentos] =
        useState<string | null>(null);

    function salvarDocumentos(
        novosDocumentos: DocumentoCorrecao[],
        lojaId: string
    ) {
        if (lojaIdDocumentos && lojaIdDocumentos !== lojaId) {
            setDocumentos([]);
            setErpOriginal(null);
        }

        setDocumentos(novosDocumentos);
        setLojaIdDocumentos(lojaId);
    }

    function salvarErp(
        erp: Record<string, unknown>,
        lojaId: string
    ) {
        if (lojaIdDocumentos && lojaIdDocumentos !== lojaId) {
            setDocumentos([]);
            setErpOriginal(null);
        }

        setErpOriginal(erp);
        setLojaIdDocumentos(lojaId);
    }

    function limparDocumentos() {
        setDocumentos([]);
        setErpOriginal(null);
        setLojaIdDocumentos(null);
    }

    return (
        <CorrecaoContext.Provider
            value={{
                documentos,
                erpOriginal,
                lojaIdDocumentos,
                salvarDocumentos,
                salvarErp,
                limparDocumentos,
            }}
        >
            {children}
        </CorrecaoContext.Provider>
    );
}

export function useCorrecao() {
    const contexto = useContext(CorrecaoContext);

    if (!contexto) {
        throw new Error(
            "useCorrecao deve ser utilizado dentro de CorrecaoProvider."
        );
    }

    return contexto;
}
