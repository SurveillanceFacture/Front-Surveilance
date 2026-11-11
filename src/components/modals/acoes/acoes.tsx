"use client";

import { usePathname } from "next/navigation";
import styles from "./acoes.module.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEdit, faTrash, faXmark } from "@fortawesome/free-solid-svg-icons";

interface AcoesProps {
    onFechar: () => void;
}

export default function Acoes({ onFechar }: AcoesProps) {
    const pathname = usePathname();

    return (
        <div className={styles.modal}>

            {pathname.includes("/empresas") && (
                <>
                    <button className={styles.btnAcoes}>
                        Editar <FontAwesomeIcon icon={faEdit} size="1x" color="var(--cor-principal)"/>
                    </button>

                    <button className={styles.btnAcoes}>
                        Inativar <FontAwesomeIcon icon={faTrash} size="1x" color="var(--cor-principal)"/>
                    </button>
                </>
            )}

            {pathname.includes("/representantes") && (
                <>
                    <button className={styles.btnAcoes}>
                        Editar <FontAwesomeIcon icon={faEdit} size="1x" color="var(--cor-principal)"/>
                    </button>

                    <button className={styles.btnAcoes}>
                        Inativar <FontAwesomeIcon icon={faTrash} size="1x" color="var(--cor-principal)"/>
                    </button>
                </>
            )}

            <button
                className={styles.btnAcoes}
                onClick={onFechar}
            >
                Fechar <FontAwesomeIcon icon={faXmark} size="1x" color="var(--cor-secundaria)"/>
            </button>

        </div>
    );
}