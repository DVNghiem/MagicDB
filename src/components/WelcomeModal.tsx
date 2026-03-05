import React from "react";
import { Sparkles, ArrowRight, Database, Zap } from "lucide-react";

interface WelcomeModalProps {
    isOpen: boolean;
    onGetStarted: () => void;
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({
    isOpen,
    onGetStarted,
}) => {
    if (!isOpen) return null;

    return (
        <div
            style={{
                position: "fixed",
                inset: 0,
                zIndex: 60,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(0,0,0,0.8)",
                backdropFilter: "blur(12px)",
            }}
        >
            <div
                className="fade-in"
                style={{
                    width: 480,
                    background: "var(--color-bg-secondary)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 20,
                    padding: 40,
                    textAlign: "center",
                }}
            >
                {/* Logo */}
                <div
                    style={{
                        width: 64,
                        height: 64,
                        borderRadius: 18,
                        background: "linear-gradient(135deg, var(--color-accent), #6344e0, #4c2fba)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        margin: "0 auto 24px",
                        boxShadow: "0 8px 32px var(--color-accent-soft)",
                    }}
                >
                    <Sparkles size={30} color="white" />
                </div>

                <h1
                    style={{
                        fontSize: 28,
                        fontWeight: 800,
                        letterSpacing: "-0.03em",
                        marginBottom: 8,
                    }}
                >
                    Welcome to MagicDB
                </h1>
                <p
                    style={{
                        fontSize: 14,
                        color: "var(--color-text-secondary)",
                        lineHeight: 1.6,
                        marginBottom: 32,
                    }}
                >
                    Query your database with natural language.
                    <br />
                    No SQL knowledge required.
                </p>

                {/* Feature highlights */}
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 12,
                        marginBottom: 32,
                        textAlign: "left",
                    }}
                >
                    {[
                        { icon: <Zap size={16} />, title: "AI-Powered SQL", desc: "Ask in English or Vietnamese, get instant SQL" },
                        { icon: <Database size={16} />, title: "Multi-Database", desc: "PostgreSQL, MySQL, and SQLite supported" },
                        { icon: <Sparkles size={16} />, title: "Safe & Secure", desc: "Read-only queries, no data modification ever" },
                    ].map((f, i) => (
                        <div
                            key={i}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 14,
                                padding: "12px 16px",
                                borderRadius: 12,
                                background: "var(--color-bg-tertiary)",
                                border: "1px solid var(--color-border-subtle)",
                            }}
                        >
                            <div
                                style={{
                                    width: 34,
                                    height: 34,
                                    borderRadius: 8,
                                    background: "var(--color-accent-soft)",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    color: "var(--color-accent)",
                                    flexShrink: 0,
                                }}
                            >
                                {f.icon}
                            </div>
                            <div>
                                <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 1 }}>{f.title}</p>
                                <p style={{ fontSize: 11, color: "var(--color-text-muted)" }}>{f.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <button
                    className="btn-primary"
                    onClick={onGetStarted}
                    style={{
                        width: "100%",
                        padding: "12px 24px",
                        fontSize: 14,
                        fontWeight: 600,
                    }}
                >
                    Get Started
                    <ArrowRight size={16} />
                </button>
            </div>
        </div>
    );
};
