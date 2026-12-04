"use client";
import { useEffect, useState } from "react";
import styles from "./cadastro.module.css";
import { api } from "@/services/api";
import type { EmpresaRequest } from "@/types/empresa";
import type { RepresentanteRequest, RepresentanteCadastroRequest } from "@/types/representante";

interface Usuario {
    usuarioId: string;
    nomeUsuario: string;
    tipoUsuarioId: number;
}

interface DadosCadastro {
    lojaId?: string;
    usuarioId?: string;
    nome?: string;
    nomeUsuario?: string;
    email?: string;
    tipo?: string;
    tipoUsuarioId?: number;
    empresa?: string;
    cnpj?: string;
    razaoSocial?: string;

    rede?: string | null;
    cidade?: string | null;
    uf?: string | null;
    codigoErp?: string | null;

    auditor?: {
        usuarioId: string;
        nome: string;
    } | null;

    gerente?: {
        usuarioId: string;
        nome: string;
    } | null;
}

type CadastroProps =
    | {
        tipo: "empresa";
        modo: "cadastrar" | "editar";
        dados?: DadosCadastro;
        onFechar: () => void;
        onSalvar?: (dados: EmpresaRequest) => Promise<void> | void;
    }
    | {
        tipo: "representante";
        modo: "cadastrar";
        dados?: DadosCadastro;
        onFechar: () => void;
        onSalvar?: (dados: RepresentanteCadastroRequest) => Promise<void> | void;
    }
    | {
        tipo: "representante";
        modo: "editar";
        dados?: DadosCadastro;
        onFechar: () => void;
        onSalvar?: (dados: RepresentanteRequest) => Promise<void> | void;
    };

export default function Cadastro(props: CadastroProps) {

    const { tipo, modo, dados, onFechar } = props;

    const titulo = modo === "editar" ? "Editar" : "Cadastrar";

    // CAMPOS DE EMPRESA
    const [razaoSocial, setRazaoSocial] = useState(
        dados?.razaoSocial ?? dados?.nome ?? ""
    );

    const [rede, setRede] = useState(dados?.rede ?? "");
    const [cidade, setCidade] = useState(dados?.cidade ?? "");
    const [uf, setUf] = useState(dados?.uf ?? "");
    const [codigoErp, setCodigoErp] = useState(dados?.codigoErp ?? "");

    const [cnpj, setCnpj] = useState(dados?.cnpj ?? "");

    const [usuarios, setUsuarios] = useState<Usuario[]>([]);

    const [auditorId, setAuditorId] = useState(
        dados?.auditor?.usuarioId ?? ""
    );

    const [gerenteId, setGerenteId] = useState(
        dados?.gerente?.usuarioId ?? ""
    );

    const [gerentesVinculados, setGerentesVinculados] = useState<string[]>([]);

    // CAMPOS DE REPRESENTANTE
    const [nomeRepresentante, setNomeRepresentante] = useState(
        dados?.nomeUsuario ?? dados?.nome ?? ""
    );

    const [email, setEmail] = useState(dados?.email ?? "");

    const [senha, setSenha] = useState("");

    const [tipoUsuarioId, setTipoUsuarioId] = useState(
        dados?.tipoUsuarioId?.toString() ?? ""
    );

    // ESTADOS GERAIS
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState("");

    // CARREGAMENTO DOS DADOS DE EMPRESA
    useEffect(() => {
        if (tipo !== "empresa") return;

        async function carregarDados() {
            try {
                const [respostaUsuarios, respostaLojas] = await Promise.all([
                    api.get("usuarios"),
                    api.get("lojas")
                ]);

                const listaUsuarios = Array.isArray(respostaUsuarios.data)
                    ? respostaUsuarios.data
                    : respostaUsuarios.data.itens ?? [];

                const listaLojas = Array.isArray(respostaLojas.data)
                    ? respostaLojas.data
                    : respostaLojas.data.itens ?? [];

                setUsuarios(listaUsuarios);

                const idsGerentes = listaLojas
                    .filter((loja: any) => loja.lojaId !== dados?.lojaId)
                    .map((loja: any) => loja.gerente?.usuarioId)
                    .filter(Boolean);

                setGerentesVinculados(idsGerentes);

            } catch (error) {
                console.error("Erro ao carregar dados:", error);
                setErro("Não foi possível carregar os usuários e empresas.");
            }
        }

        carregarDados();
    }, [tipo, dados?.lojaId]);

    // FILTROS DE EMPRESA
    const auditores = usuarios.filter(
        usuario => usuario.tipoUsuarioId === 2
    );

    const gerentes = usuarios.filter(
        usuario =>
            usuario.tipoUsuarioId === 3 &&
            !gerentesVinculados.includes(usuario.usuarioId)
    );

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!props.onSalvar) {
            setErro("Não foi possível salvar, tente novamente.");
            return;
        }

        try {
            setSalvando(true);
            setErro("");

            // CADASTRO E EDIÇÃO DE EMPRESA
            if (props.tipo === "empresa") {

                const auditor = auditores.find(
                    usuario => usuario.usuarioId === auditorId
                );

                const gerente = gerentes.find(
                    usuario => usuario.usuarioId === gerenteId
                );

                if (!razaoSocial.trim() || !cnpj.trim()) {
                    setErro("Preencha o nome da empresa e o CNPJ.");
                    return;
                }

                if (!auditor || !gerente) {
                    setErro("Selecione um Auditor e um Gerente.");
                    return;
                }

                const dadosEmpresa: EmpresaRequest = {
                    razaoSocial: razaoSocial.trim(),
                    cnpj: cnpj.replace(/\D/g, ""),
                    auditorUsuarioId: auditor.usuarioId,
                    gerenteUsuarioId: gerente.usuarioId,
                    rede: rede.trim(),
                    cidade: cidade.trim(),
                    uf: uf.trim().toUpperCase(),
                    codigoErp: codigoErp.trim()
                };

                await props.onSalvar(dadosEmpresa);
            }


            // CADASTRO E EDIÇÃO DE REPRESENTANTE
            else {

                if (!nomeRepresentante.trim() || !email.trim() || !tipoUsuarioId) {
                    setErro("Preencha o nome, e-mail e tipo do representante.");
                    return;
                }

                if (tipoUsuarioId !== "2" && tipoUsuarioId !== "3") {
                    setErro("Selecione um tipo de representante válido.");
                    return;
                }

                const dadosRepresentante: RepresentanteRequest = {
                    nomeUsuario: nomeRepresentante.trim(),
                    email: email.trim(),
                    tipoUsuarioId: Number(tipoUsuarioId)
                };

                if (props.modo === "cadastrar") {

                    if (!senha.trim()) {
                        setErro("Informe uma senha para o representante.");
                        return;
                    }

                    const dadosCadastro: RepresentanteCadastroRequest = {
                        ...dadosRepresentante,
                        senha
                    };

                    await props.onSalvar(dadosCadastro);

                } else {
                    await props.onSalvar(dadosRepresentante);
                }
            }

            onFechar();

        } catch (error: any) {
            console.error("Erro ao salvar:", error);

            const resposta = error.response?.data;

            const mensagem =
                resposta?.detail ||
                resposta?.mensagem ||
                resposta?.title ||
                resposta?.message ||
                "Não foi possível salvar o cadastro.";

            setErro(mensagem);

        } finally {
            setSalvando(false);
        }
    }

    return (
        <div
            className={styles.fundoModal}
            onClick={onFechar}
        >
            <div
                className={`${styles.modal} ${tipo === "empresa" ? styles.modalEmpresa : styles.modalRepresentante
                    }`}
                onClick={e => e.stopPropagation()}
            >
                <h2>
                    {titulo} {tipo === "empresa" ? "empresa" : "representante"}
                </h2>

                <form onSubmit={handleSubmit}>

                    {tipo === "empresa" ? (
                        <>
                            <label>Razão social</label>
                            <input
                                type="text"
                                value={razaoSocial}
                                onChange={e => setRazaoSocial(e.target.value)}
                                placeholder="Digite a razão social"
                                required
                            />

                            <label>CNPJ</label>
                            <input
                                type="text"
                                value={cnpj}
                                onChange={e => setCnpj(e.target.value)}
                                placeholder="Digite o CNPJ"
                                required
                            />

                            <label>Rede</label>
                            <input
                                type="text"
                                value={rede}
                                onChange={e => setRede(e.target.value)}
                                placeholder="Digite o nome da rede"
                                required
                            />

                            <label>Cidade</label>
                            <input
                                type="text"
                                value={cidade}
                                onChange={e => setCidade(e.target.value)}
                                placeholder="Digite a cidade"
                                required
                            />

                            <label>UF</label>
                            <input
                                type="text"
                                value={uf}
                                onChange={e => setUf(e.target.value.toUpperCase())}
                                placeholder="Ex.: SP"
                                maxLength={2}
                                required
                            />

                            <label>Código ERP</label>
                            <input
                                type="text"
                                value={codigoErp}
                                onChange={e => setCodigoErp(e.target.value)}
                                placeholder="Digite o código da loja no ERP"
                                required
                            />

                            <label>Auditor</label>
                            <select
                                value={auditorId}
                                onChange={e => setAuditorId(e.target.value)}
                                required
                            >
                                <option value="">Selecione um auditor</option>

                                {auditores.map(usuario => (
                                    <option
                                        key={usuario.usuarioId}
                                        value={usuario.usuarioId}
                                    >
                                        {usuario.nomeUsuario}
                                    </option>
                                ))}
                            </select>

                            <label>Gerente</label>
                            <select
                                value={gerenteId}
                                onChange={e => setGerenteId(e.target.value)}
                                required
                            >
                                <option value="">Selecione um gerente</option>

                                {gerentes.map(usuario => (
                                    <option
                                        key={usuario.usuarioId}
                                        value={usuario.usuarioId}
                                    >
                                        {usuario.nomeUsuario}
                                    </option>
                                ))}
                            </select>
                        </>
                    ) : (
                        <>
                            <label>Nome do representante</label>
                            <input
                                type="text"
                                value={nomeRepresentante}
                                onChange={e => setNomeRepresentante(e.target.value)}
                                placeholder="Digite o nome"
                                required
                            />

                            <label>E-mail</label>
                            <input
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                placeholder="Digite o e-mail"
                                required
                            />

                            <label>Tipo de representante</label>
                            <select
                                value={tipoUsuarioId}
                                onChange={e => setTipoUsuarioId(e.target.value)}
                                required
                            >
                                <option value="">Selecione o tipo</option>
                                <option value="2">Auditor</option>
                                <option value="3">Gerente</option>
                            </select>

                            {modo === "cadastrar" && (
                                <>
                                    <label>Senha</label>
                                    <input
                                        type="password"
                                        value={senha}
                                        onChange={e => setSenha(e.target.value)}
                                        placeholder="Digite a senha"
                                        required
                                    />
                                </>
                            )}
                        </>
                    )}

                    {erro && <p>{erro}</p>}

                    <div className={styles.botoes}>
                        <button
                            type="button"
                            onClick={onFechar}
                            disabled={salvando}
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            disabled={salvando}
                        >
                            {salvando
                                ? "Salvando..."
                                : modo === "editar"
                                    ? "Salvar alterações"
                                    : "Cadastrar"
                            }
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}
