"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import styles from "./Sidebar.module.css";

type SidebarItemProps = {
    label: string;
    icon: IconDefinition;
    href?: string;
    onClick?: () => void;
    variant?: "box" | "plain";
    rightIcon?: IconDefinition;
    expanded?: boolean;
};

export default function SidebarItem({
                                        label,
                                        icon,
                                        href,
                                        onClick,
                                        variant = "plain",
                                        rightIcon,
                                        expanded = false,
                                    }: SidebarItemProps) {
    const pathname = usePathname();
    const active = href
        ? pathname === href || (href !== "/" && pathname.startsWith(`${href}/`))
        : false;

    const className = [
        styles.item,
        variant === "box" ? styles.itemBox : styles.itemPlain,
        active ? styles.active : "",
    ]
        .filter(Boolean)
        .join(" ");

    const content = (
        <>
            <FontAwesomeIcon icon={icon} className={styles.icon} fixedWidth />
            <span>{label}</span>
            {rightIcon && (
                <FontAwesomeIcon
                    icon={rightIcon}
                    className={`${styles.rightIcon} ${expanded ? styles.rotated : ""}`}
                />
            )}
        </>
    );

    return (
        <li>
            {href ? (
                <Link href={href} className={className} aria-current={active ? "page" : undefined}>
                    {content}
                </Link>
            ) : (
                <button
                    type="button"
                    className={`${className} ${styles.itemButton}`}
                    onClick={onClick}
                    aria-expanded={rightIcon ? expanded : undefined}
                >
                    {content}
                </button>
            )}
        </li>
    );
}