"use client";
import styles from "./acoes.module.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEdit, faTrash, faXmark, faRotateLeft, faEye } from "@fortawesome/free-solid-svg-icons";

interface AcoesProps {
    ativo: boolean;
    onFechar: () => void;
    onEditar: () => void;
    onInativar: () => void;
    onReativar: () => void;
}

export default function Acoes({ ativo, onFechar, onEditar, onInativar, onReativar}: AcoesProps) {

    return (
        <div className={styles.modal}>

            {ativo ? (
                <>
                    <button
                        type="button"
                        className={styles.btnAcoes}
                        onClick={onEditar}
                    >
                        Editar
                        <FontAwesomeIcon icon={faEdit} color="var(--cor-principal)" />
                    </button>

                    <button
                        type="button"
                        className={styles.btnAcoes}
                        onClick={onInativar}
                    >
                        Inativar
                        <FontAwesomeIcon icon={faTrash} color="var(--cor-principal)" />
                    </button>
                </>
            ) : (
                <>
                    <button
                        type="button"
                        className={styles.btnAcoes}
                        onClick={onReativar}
                    >
                        Reativar
                        <FontAwesomeIcon icon={faRotateLeft} color="var(--cor-principal)" />
                    </button>
                </>
            )}

            <button
                type="button"
                className={styles.btnAcoes}
                onClick={onFechar}
            >
                Fechar
                <FontAwesomeIcon icon={faXmark} color="var(--cor-secundaria)" />
            </button>

        </div>
    );
}
