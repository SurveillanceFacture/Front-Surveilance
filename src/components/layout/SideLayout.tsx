import type { ReactNode } from "react";
import AppSidebar from "@/components/sidebar/AppSidebar";

type PageShellProps = {
    children: ReactNode;
};

export default function SideLayout({ children }: PageShellProps) {
    return (
        <div style={{ display: "flex", minHeight: "100vh" }}>
            <AppSidebar />
            <main style={{ flex: 1, minWidth: 0, padding: 24 }}>{children}</main>
        </div>
    );
}