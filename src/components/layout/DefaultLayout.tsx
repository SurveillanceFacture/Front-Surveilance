import type { ReactNode } from "react";
import AppSidebar from "@/components/sidebar/AppSidebar";
import AppHeader from "@/components/header/AppHeader";

type PageShellProps = {
    children: ReactNode;
};

export default function DefaultLayout({ children }: PageShellProps) {
    return (
        <div style={{ minHeight: "100vh" }}>
            <AppSidebar />

            <div
                style={{
                    marginLeft: 240,
                    minWidth: 0,
                    minHeight: "100vh",
                    backgroundColor: "#fdfbf0",
                }}
            >
                <AppHeader />

                {children}
            </div>
        </div>
    );
}