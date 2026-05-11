import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ArrowRight, Database, Zap, ChevronDown, ChevronLeft, Clipboard } from "lucide-react";
import { scaleIn } from "../animations";

interface WelcomeModalProps {
    isOpen: boolean;
    onGetStarted: () => void;
}

type Step = 1 | 2;

export const WelcomeModal: React.FC<WelcomeModalProps> = ({
    isOpen,
    onGetStarted,
}) => {
    const [currentStep, setCurrentStep] = useState<Step>(1);
    const [dbType, setDbType] = useState<"postgresql" | "mysql" | "sqlite" | "other">("postgresql");
    const [apiKeyExpanded, setApiKeyExpanded] = useState(false);

    if (!isOpen) return null;

    const handleNext = () => {
        setCurrentStep(2);
    };

    const handleBack = () => {
        setCurrentStep(1);
    };

    const handleComplete = () => {
        onGetStarted();
    };

    return (
        <div className="backdrop-welcome">
            <motion.div
                className="welcome-card"
                variants={scaleIn}
                initial="hidden"
                animate="visible"
                style={{
                    position: "relative",
                    width: 480,
                    maxHeight: "90vh",
                    overflowY: "auto",
                    background: "var(--color-bg-secondary)",
                    border: "1px solid var(--color-border)",
                    borderRadius: "var(--radius-2xl)",
                    padding: "var(--space-10)",
                    textAlign: "center",
                    boxShadow: "var(--shadow-lg)",
                }}
            >
                {/* Step indicator dots */}
                <div style={{
                    display: "flex",
                    justifyContent: "center",
                    gap: "var(--space-2)",
                    marginBottom: "var(--space-8)",
                }}>
                    <div
                        style={{
                            width: 6,
                            height: 6,
                            borderRadius: "var(--radius-full)",
                            background: currentStep === 1 ? "var(--color-accent)" : "var(--color-border)",
                            transition: "background var(--duration-normal) var(--ease-out)",
                        }}
                    />
                    <div
                        style={{
                            width: 6,
                            height: 6,
                            borderRadius: "var(--radius-full)",
                            background: currentStep === 2 ? "var(--color-accent)" : "var(--color-border)",
                            transition: "background var(--duration-normal) var(--ease-out)",
                        }}
                    />
                </div>

                <AnimatePresence mode="wait" initial={false}>
                    {currentStep === 1 ? (
                        <motion.div
                            key="step1"
                            variants={{
                                hidden: { opacity: 0, x: -20 },
                                visible: { opacity: 1, x: 0, transition: { duration: 0.25, ease: [0.4, 0, 0.2, 1] } },
                                exit: { opacity: 0, x: 20, transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } },
                            }}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                        >
                            {/* Logo */}
                            <div
                                style={{
                                    width: 48,
                                    height: 48,
                                    borderRadius: "var(--radius-xl, 12px)",
                                    background: "linear-gradient(135deg, var(--color-accent), #6344e0, #4c2fba)",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    margin: "0 auto var(--space-6)",
                                    boxShadow: "0 8px 32px var(--color-accent-soft)",
                                }}
                            >
                                <Sparkles size={24} color="white" />
                            </div>

                            {/* Heading */}
                            <h1
                                style={{
                                    fontSize: "var(--text-2xl)",
                                    fontWeight: 800,
                                    letterSpacing: "-0.03em",
                                    marginBottom: "var(--space-2)",
                                    color: "var(--color-text-primary)",
                                }}
                            >
                                Welcome to MagicDB
                            </h1>

                            {/* Tagline */}
                            <p
                                style={{
                                    fontSize: "var(--text-base)",
                                    color: "var(--color-text-secondary)",
                                    lineHeight: 1.6,
                                    marginBottom: "var(--space-8)",
                                }}
                            >
                                Your AI-powered database IDE
                            </p>

                            {/* Feature cards */}
                            <div
                                style={{
                                    display: "flex",
                                    gap: "var(--space-4)",
                                    marginBottom: "var(--space-8)",
                                }}
                            >
                                {[
                                    { icon: <Zap size={16} />, title: "Write SQL Faster", desc: "AI assists your queries" },
                                    { icon: <Sparkles size={16} />, title: "Natural Language", desc: "Ask in plain English" },
                                    { icon: <Database size={16} />, title: "Instant Results", desc: "Get data immediately" },
                                ].map((f, i) => (
                                    <div
                                        key={i}
                                        style={{
                                            flex: 1,
                                            padding: "var(--space-4)",
                                            borderRadius: "var(--radius-xl)",
                                            background: "var(--color-bg-tertiary)",
                                            border: "1px solid var(--color-border-subtle)",
                                            textAlign: "center",
                                        }}
                                    >
                                        <div
                                            style={{
                                                width: 32,
                                                height: 32,
                                                borderRadius: 8,
                                                background: "var(--color-accent-soft)",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                color: "var(--color-accent)",
                                                margin: "0 auto var(--space-2)",
                                            }}
                                        >
                                            {f.icon}
                                        </div>
                                        <p style={{ fontSize: 11, fontWeight: 600, marginBottom: 2, color: "var(--color-text-primary)" }}>{f.title}</p>
                                        <p style={{ fontSize: 10, color: "var(--color-text-muted)" }}>{f.desc}</p>
                                    </div>
                                ))}
                            </div>

                            {/* CTA */}
                            <button
                                className="btn-primary"
                                onClick={handleNext}
                                style={{
                                    width: "100%",
                                    height: 44,
                                    fontSize: "var(--text-base)",
                                    fontWeight: 600,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    gap: "var(--space-2)",
                                }}
                            >
                                Get Started
                                <ArrowRight size={16} />
                            </button>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="step2"
                            variants={{
                                hidden: { opacity: 0, x: 20 },
                                visible: { opacity: 1, x: 0, transition: { duration: 0.25, ease: [0.4, 0, 0.2, 1] } },
                                exit: { opacity: 0, x: -20, transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } },
                            }}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                        >
                            {/* Back button */}
                            <button
                                onClick={handleBack}
                                aria-label="Go back"
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "var(--space-1)",
                                    background: "transparent",
                                    border: "none",
                                    color: "var(--color-text-secondary)",
                                    fontSize: "var(--text-sm)",
                                    cursor: "pointer",
                                    padding: 0,
                                    marginBottom: "var(--space-6)",
                                    transition: "color var(--duration-normal) var(--ease-out)",
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.color = "var(--color-text-primary)"}
                                onMouseLeave={(e) => e.currentTarget.style.color = "var(--color-text-secondary)"}
                            >
                                <ChevronLeft size={16} />
                                Back
                            </button>

                            {/* Heading */}
                            <h2
                                style={{
                                    fontSize: "var(--text-xl)",
                                    fontWeight: 700,
                                    marginBottom: "var(--space-6)",
                                    color: "var(--color-text-primary)",
                                }}
                            >
                                Let's get started
                            </h2>

                            {/* Database type */}
                            <div style={{ marginBottom: "var(--space-5)", textAlign: "left" }}>
                                <label
                                    style={{
                                        display: "block",
                                        fontSize: "var(--text-sm)",
                                        color: "var(--color-text-secondary)",
                                        marginBottom: "var(--space-2)",
                                    }}
                                >
                                    Database Type
                                </label>
                                <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
                                    {[
                                        { value: "postgresql", label: "PostgreSQL" },
                                        { value: "mysql", label: "MySQL" },
                                        { value: "sqlite", label: "SQLite" },
                                        { value: "other", label: "Other" },
                                    ].map((opt) => (
                                        <button
                                            key={opt.value}
                                            onClick={() => setDbType(opt.value as typeof dbType)}
                                            style={{
                                                padding: "var(--space-2) var(--space-3)",
                                                borderRadius: "var(--radius-lg)",
                                                border: "1px solid",
                                                borderColor: dbType === opt.value ? "var(--color-accent)" : "var(--color-border)",
                                                background: dbType === opt.value ? "var(--color-accent-soft)" : "transparent",
                                                color: dbType === opt.value ? "var(--color-accent)" : "var(--color-text-secondary)",
                                                fontSize: "var(--text-sm)",
                                                cursor: "pointer",
                                                transition: "all var(--duration-normal) var(--ease-out)",
                                            }}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Connection string */}
                            <div style={{ marginBottom: "var(--space-5)", textAlign: "left" }}>
                                <label
                                    style={{
                                        display: "block",
                                        fontSize: "var(--text-sm)",
                                        color: "var(--color-text-secondary)",
                                        marginBottom: "var(--space-2)",
                                    }}
                                >
                                    Connection String
                                </label>
                                <input
                                    type="text"
                                    className="input-field"
                                    placeholder="postgresql://user:pass@localhost:5432/mydb"
                                    style={{
                                        width: "100%",
                                        fontFamily: "var(--font-mono)",
                                        fontSize: "var(--text-sm)",
                                    }}
                                />
                            </div>

                            {/* API Key collapsible */}
                            <div style={{ marginBottom: "var(--space-6)", textAlign: "left" }}>
                                <button
                                    onClick={() => setApiKeyExpanded(!apiKeyExpanded)}
                                    style={{
                                        width: "100%",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        padding: "var(--space-3) var(--space-4)",
                                        background: "var(--color-bg-tertiary)",
                                        border: "1px solid var(--color-border)",
                                        borderRadius: "var(--radius-lg)",
                                        color: "var(--color-text-secondary)",
                                        fontSize: "var(--text-sm)",
                                        cursor: "pointer",
                                        transition: "all var(--duration-normal) var(--ease-out)",
                                    }}
                                >
                                    <span style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                                        <Sparkles size={14} />
                                        Add API Key (optional)
                                    </span>
                                    <motion.div
                                        animate={{ rotate: apiKeyExpanded ? 180 : 0 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <ChevronDown size={16} />
                                    </motion.div>
                                </button>

                                <AnimatePresence>
                                    {apiKeyExpanded && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: "auto", opacity: 1, transition: { duration: 0.2 } }}
                                            exit={{ height: 0, opacity: 0, transition: { duration: 0.15 } }}
                                            style={{ overflow: "hidden" }}
                                        >
                                            <div style={{ paddingTop: "var(--space-3)" }}>
                                                <div style={{ position: "relative" }}>
                                                    <input
                                                        type="password"
                                                        className="input-field"
                                                        placeholder="sk-..."
                                                        style={{
                                                            width: "100%",
                                                            paddingRight: 44,
                                                        }}
                                                    />
                                                    <button
                                                        aria-label="Paste from clipboard"
                                                        style={{
                                                            position: "absolute",
                                                            right: 8,
                                                            top: "50%",
                                                            transform: "translateY(-50%)",
                                                            background: "transparent",
                                                            border: "none",
                                                            color: "var(--color-text-muted)",
                                                            cursor: "pointer",
                                                            padding: "var(--space-2)",
                                                        }}
                                                    >
                                                        <Clipboard size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            {/* CTA */}
                            <button
                                className="btn-primary"
                                onClick={handleComplete}
                                style={{
                                    width: "100%",
                                    height: 44,
                                    fontSize: "var(--text-base)",
                                    fontWeight: 600,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    gap: "var(--space-2)",
                                }}
                            >
                                Start Using MagicDB
                                <ArrowRight size={16} />
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    );
};