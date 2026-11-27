import type { ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faArrowUpRightFromSquare,
    faBuilding,
    faCheck,
    faLink,
    faScroll,
    faShieldHalved,
    faWandMagicSparkles,
    type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";
import DefaultLayout from "@/components/layout/DefaultLayout";
import "./Diagnostico.css";
import IdentificacaoLoja from "@/components/layout/IdentificacaoLoja";

type Severidade = "critico" | "aviso";
type VarianteBotao = "primario" | "secundario" | "confirmar";

type Acao = {
    label: string;
    icon: IconDefinition;
    variante: VarianteBotao;
};

type Apontamento = {
    id: string;
    titulo: string;
    severidade: Severidade;
    badge: string;
    referencia: string;
    descricao: ReactNode;
    acoes: Acao[];
};

const apontamentos: Apontamento[] = [
    {
        id: "icms-st",
        titulo: "Discrepância no Cálculo de ICMS-ST (Linha 14 XML vs Linha 14 JSON)",
        severidade: "critico",
        badge: "Crítico",
        referencia: "Regra Fiscal SEFAZ: Rejeição 539",
        descricao: (
            <>
                O XML original declara <code>&lt;vBCST&gt;0.00&lt;/vBCST&gt;</code> com Código de
                Situação Tributária (CST) 010, porém a legislação do estado de destino e o regime da
                contraparte estipulam Base de Cálculo de Substituição Tributária de{" "}
                <strong>R$ 12.450,00</strong>. Há iminência de bloqueio imediato na validação e multa
                sobre diferencial de alíquota.
            </>
        ),
        acoes: [
            { label: "Aplicar Correção Automática no JSON", icon: faWandMagicSparkles, variante: "primario" },
            { label: "Ver Norma Tributária (Convênio ICMS 142/18)", icon: faScroll, variante: "secundario" },
        ],
    },
    {
        id: "ean-gtin",
        titulo: "Incompatibilidade de Código EAN/GTIN do Produto (Linha 16 XML)",
        severidade: "critico",
        badge: "Crítico",
        referencia: "Validação de Catálogo ERP: Item #40921",
        descricao: (
            <>
                A tag <code>&lt;cEAN&gt;SEM GTIN&lt;/cEAN&gt;</code> informada pelo fornecedor diverge
                do cadastro oficial mantido no ERP Soberania, no qual o produto possui código global
                registrado <strong>7891000315482</strong>. O faturamento sem GTIN poderá gerar
                penalidades na emissão de contra-nota.
            </>
        ),
        acoes: [
            { label: "Vincular ao Cadastro Oficial", icon: faLink, variante: "primario" },
            { label: "Abrir Ficha de Produto", icon: faArrowUpRightFromSquare, variante: "secundario" },
        ],
    },
    {
        id: "timestamp",
        titulo: "Divergência de Timestamp de Emissão (ISO 8601 vs UTC-3) (Linha 22)",
        severidade: "aviso",
        badge: "Aviso",
        referencia: "Padrão Temporal: Horário de Brasília",
        descricao: (
            <>
                O formato no XML não possui offset de fuso horário explicitado (
                <code>&lt;dhEmi&gt;2025-02-23T14:30:00&lt;/dhEmi&gt;</code>). A camada de inteligência
                do ERP inferiu o fuso oficial de Brasília (<code>-03:00</code>), salvaguardando a
                ordem cronológica do Livro Registro de Entradas.
            </>
        ),
        acoes: [{ label: "Manter Inferência IA (-03:00)", icon: faCheck, variante: "confirmar" }],
    },
];

export default function Diagnostico() {
    return (
        <DefaultLayout>
            <div className="dg container-fluid px-4">
                <div className="mb-4">
                    <h1 className="dg-titulo mb-2">Diagnósticos da IA</h1>
                    <div className="dg-subtitulo d-flex align-items-center gap-2">
                        <FontAwesomeIcon icon={faBuilding} />
                        <IdentificacaoLoja />
                    </div>
                </div>

                <div className="dg-painel">
                    <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                        <p className="dg-resumo mb-0">
                            {apontamentos.length} apontamentos identificados pela análise preditiva de
                            conformidade fiscal e integridade relacional ERP.
                        </p>
                        <span className="dg-risco">Risco Fiscal Médio/Alto</span>
                    </div>

                    <div className="d-flex flex-column gap-3">
                        {apontamentos.map((item) => (
                            <article key={item.id} className={`dg-card dg-card-${item.severidade}`}>
                                <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                                    <h2 className="dg-card-titulo mb-0">
                                        <span className="dg-ponto"></span>
                                        {item.titulo}
                                        <span className="dg-badge">{item.badge}</span>
                                    </h2>
                                    <span className="dg-ref">{item.referencia}</span>
                                </div>

                                <p className="dg-desc">{item.descricao}</p>

                                <div className="d-flex flex-wrap gap-2">
                                    {item.acoes.map((acao) => (
                                        <button
                                            key={acao.label}
                                            type="button"
                                            className={`btn dg-btn dg-btn-${acao.variante}`}
                                        >
                                            <FontAwesomeIcon icon={acao.icon} className="me-2" />
                                            {acao.label}
                                        </button>
                                    ))}
                                </div>
                            </article>
                        ))}
                    </div>

                    <div className="dg-rodape d-flex align-items-center justify-content-center gap-2">
                        <FontAwesomeIcon icon={faShieldHalved} />
                        <span>Auditoria assinada digitalmente com carimbo de tempo ICP-Brasil.</span>
                    </div>
                </div>
            </div>
        </DefaultLayout>
    );
}