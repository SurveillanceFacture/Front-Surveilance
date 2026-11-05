import type { ReactNode } from "react";
import AppSidebar from "@/components/sidebar/AppSidebar";
import AppHeader from "@/components/header/AppHeader";

type PageShellProps = {
    children: ReactNode;
};

export default function DefaultLayout({ children }: PageShellProps) {
    return (
        <div style={{ display: "flex", minHeight: "100vh" }}>
            <AppSidebar />
            <main style={{ flex: 1, minWidth: 0, padding: 24 , backgroundColor: "#f5f5f5"}}>
                <AppHeader />
                {children}
            </main>
        </div>
    );
}