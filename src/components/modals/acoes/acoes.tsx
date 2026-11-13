
"use client";

import styles from "./acoes.module.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faEdit,
    faTrash,
    faXmark
} from "@fortawesome/free-solid-svg-icons";

interface AcoesProps {
    onFechar: () => void;
    onEditar: () => void;
    onInativar: () => void;
}

export default function Acoes({ onFechar, onEditar, onInativar }: AcoesProps) {

    return (
        <div className={styles.modal}>

            <button
                type="button"
                className={styles.btnAcoes}
                onClick={onEditar}
            >
                Editar
                <FontAwesomeIcon
                    icon={faEdit}
                    size="1x"
                    color="var(--cor-principal)"
                />
            </button>

            <button
                type="button"
                className={styles.btnAcoes}
                onClick={onInativar}
            >
                Inativar
                <FontAwesomeIcon
                    icon={faTrash}
                    size="1x"
                    color="var(--cor-principal)"
                />
            </button>

            <button
                type="button"
                className={styles.btnAcoes}
                onClick={onFechar}
            >
                Fechar
                <FontAwesomeIcon
                    icon={faXmark}
                    size="1x"
                    color="var(--cor-secundaria)"
                />
            </button>

        </div>
    );
}
