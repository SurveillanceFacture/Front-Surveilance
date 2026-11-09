import type { ReactNode } from "react";
import AppSidebar from "@/components/sidebar/AppSidebar";
import AppHeader from "@/components/header/AppHeader";
import styles from "./DefaultLayout.module.css";

type PageShellProps = {
    children: ReactNode;
};

export default function DefaultLayout({ children }: PageShellProps) {
    return (
        <div className={styles.layout}>
            <AppSidebar />

            <div className={styles.conteudo}>
                <AppHeader />

                {children}
            </div>
        </div>
    );
}