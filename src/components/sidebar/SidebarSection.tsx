import type { ReactNode } from "react";
import styles from "./Sidebar.module.css";

type SidebarSectionProps = {
    title: string;
    children: ReactNode;
};

export default function SidebarSection({ title, children }: SidebarSectionProps) {
    return (
        <div>
            <h3 className={styles.sectionTitle}>{title}</h3>
            <ul className={styles.list}>{children}</ul>
        </div>
    );
}