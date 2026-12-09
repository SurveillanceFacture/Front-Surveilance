"use client";

import { useEffect, useRef, useState } from "react";

import { classeGravidade, nomeGravidade } from "@/hooks/useDivergencias";
import type { GravidadeDivergencia } from "@/types/divergencias";

type Valor = "Todas" | GravidadeDivergencia;

interface Props {
    valor: Valor;
    opcoes: Valor[];
    onChange: (valor: Valor) => void;
}

const rotulo = (v: Valor) => (v === "Todas" ? "Todas" : nomeGravidade(v));

const Ponto = ({ valor }: { valor: Valor }) =>
    valor === "Todas" ? null : (
        <span
            className={`dx-ponto dx-gravidade-${classeGravidade(valor)}`}
            aria-hidden="true"
        ></span>
    );

export default function FiltroGravidade({ valor, opcoes, onChange }: Props) {
    const [aberto, setAberto] = useState(false);
    const [indiceFoco, setIndiceFoco] = useState(-1);
    const raiz = useRef<HTMLDivElement>(null);

    // Fecha ao clicar fora
    useEffect(() => {
        if (!aberto) return;

        const aoClicar = (e: MouseEvent) => {
            if (!raiz.current?.contains(e.target as Node)) setAberto(false);
        };

        document.addEventListener("mousedown", aoClicar);
        return () => document.removeEventListener("mousedown", aoClicar);
    }, [aberto]);

    const abrir = () => {
        setIndiceFoco(Math.max(0, opcoes.indexOf(valor)));
        setAberto(true);
    };

    const escolher = (op: Valor) => {
        onChange(op);
        setAberto(false);
    };

    const aoTeclar = (e: React.KeyboardEvent) => {
        if (e.key === "Escape") {
            setAberto(false);
            return;
        }

        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (!aberto) return abrir();

            const passo = e.key === "ArrowDown" ? 1 : -1;
            setIndiceFoco((i) => (i + passo + opcoes.length) % opcoes.length);
            return;
        }

        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (!aberto) return abrir();
            if (indiceFoco >= 0) escolher(opcoes[indiceFoco]);
        }
    };

    return (
        <div
            className={`dx-select-wrap ${aberto ? "aberto" : ""}`}
            ref={raiz}
            onKeyDown={aoTeclar}
        >
            <button
                type="button"
                className="dx-select-btn"
                aria-haspopup="listbox"
                aria-expanded={aberto}
                onClick={() => (aberto ? setAberto(false) : abrir())}
            >
                <span className="dx-select-rotulo">Gravidade:</span>
                <span className="dx-select-valor">
                    <Ponto valor={valor} />
                    {rotulo(valor)}
                </span>
                <i className="bi bi-chevron-down dx-select-seta"></i>
            </button>

            {aberto && (
                <ul className="dx-select-menu" role="listbox">
                    {opcoes.map((op, i) => (
                        <li
                            key={op}
                            role="option"
                            aria-selected={op === valor}
                            className={`dx-select-item ${
                                op === valor ? "selecionado" : ""
                            } ${i === indiceFoco ? "foco" : ""}`}
                            onMouseEnter={() => setIndiceFoco(i)}
                            onClick={() => escolher(op)}
                        >
                            <Ponto valor={op} />
                            <span>{rotulo(op)}</span>
                            {op === valor && (
                                <i className="bi bi-check2 dx-select-check"></i>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
