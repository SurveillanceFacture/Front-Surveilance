"use client";
import { useUser } from "@/contexts/UserContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBell } from "@fortawesome/free-regular-svg-icons";

type AppHeaderProps = {
    hasNotifications?: boolean;
};

function getInitial(name: string) {
    return name.trim().charAt(0).toUpperCase();
}

export default function AppHeader({
                                      hasNotifications = true,
                                  }: AppHeaderProps) {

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
                aria-label="Notificações"
                style={{
                    position: "relative",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: 4,
                    color: "#0f3b2a",
                    fontSize: 16,
                }}
            >
                <FontAwesomeIcon icon={faBell} />

                {hasNotifications && (
                    <span
                        style={{
                            position: "absolute",
                            top: 2,
                            right: 3,
                            width: 7,
                            height: 7,
                            borderRadius: "50%",
                            background: "#d62828",
                        }}
                    />
                )}
            </button>

            <div
                style={{
                    width: 1,
                    height: 28,
                    background: "#c9c9c0"
                }}
            />

            <div style={{
                display: "flex",
                alignItems: "center",
                gap: 10
            }}>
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
            </div>
        </header>
    );
}
