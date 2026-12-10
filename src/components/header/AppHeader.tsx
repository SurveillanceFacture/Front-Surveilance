"use client";
import { useUser } from "@/contexts/UserContext";

type AppHeaderProps = {
    onAbrirConta: () => void;
};

function getInitial(name: string) {
    return name.trim().charAt(0).toUpperCase();
}

export default function AppHeader({ onAbrirConta }: AppHeaderProps) {

    const { user: current } = useUser();

    return (
        <header
            style={{
                display: "flex",
                justifyContent: "flex-end",
                alignItems: "center",
                gap: 16,
                marginBottom: 24,
                backgroundColor: "var(--cor-terciariaBege)",
                width: "100%",
                padding: " 1% 2% 1% 1%"
            }}
        >
            <button
                type="button"
                onClick={onAbrirConta}
                aria-label="Editar perfil"
                title="Editar perfil"
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    background: "none",
                    border: "none",
                    padding: 4,
                    cursor: "pointer",
                    textAlign: "left"
                }}
            >
                {current.avatarUrl ? (
                    <img
                        src={current.avatarUrl}
                        alt={current.name}
                        style={{
                            width: 36,
                            height: 36,
                            borderRadius: "50%",
                            objectFit: "cover",
                        }}
                    />
                ) : (
                    <div
                        style={{
                            width: 36,
                            height: 36,
                            borderRadius: "50%",
                            background: "#0f3b2a",
                            color: "#fff",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontWeight: 600,
                            fontSize: 15,
                        }}
                    >
                        {getInitial(current.name)}
                    </div>
                )}

                <div style={{
                    display: "flex",
                    flexDirection: "column",
                    lineHeight: 1.2
                }}>
                    <span style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#1a1a1a"
                    }}>
                        {current.name}
                    </span>

                    <span style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: "#555"
                    }}>
                        {current.role}
                    </span>
                </div>
            </button>
        </header>
    );
}
