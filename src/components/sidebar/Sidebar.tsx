import Image from "next/image";
import type { ReactNode } from "react";
import styles from "./Sidebar.module.css";

type SidebarProps = {
    logoSrc?: string;
    children: ReactNode;
};

export default function Sidebar({ logoSrc, children }: SidebarProps) {
    logoSrc = "/imgs/logoSimples.jpg"
    return (
        <aside className={styles.sb}>
            <div className={styles.brand}>
                <div className={styles.logo}>
                    {logoSrc ? (
                        <Image src={logoSrc} alt="Surveillance Facture" width={44} height={44} />
                    ) : (
                        <span>S</span>
                    )}
                </div>
                <div className={styles.brandText}>
                    <strong>SURVEILLANCE</strong>
                    <em>FACTURE</em>
                </div>
            </div>

            <nav className={styles.nav} aria-label="Navegação principal">
                {children}
            </nav>
        </aside>
    );
}