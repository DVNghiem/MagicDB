import React, { useState, useRef, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import {
    Send,
    Loader2,
    Trash2,
    Sparkles,
    User,
    AlertCircle,
} from "lucide-react";

interface LlmResponse {
    sql: string;
    explanation: string;
}

interface Message {
    role: "user" | "assistant";
    content: string;
    sql?: string;
    explanation?: string;
    isError?: boolean;
}

interface MagicChatProps {
    isConnected: boolean;
    isConfigured: boolean;
    onSqlGenerated: (sql: string) => void;
}

export const MagicChat: React.FC<MagicChatProps> = ({
    isConnected,
    isConfigured,
    onSqlGenerated,
}) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || loading) return;

        const userMessage = input.trim();
        setInput("");
        setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
        setLoading(true);

        try {
            // Use generate_sql for first message, chat_message for follow-ups
            const isFirstMessage = messages.filter(m => m.role === "user").length === 0;
            const response = isFirstMessage
                ? await invoke<LlmResponse>("generate_sql", { prompt: userMessage })
                : await invoke<LlmResponse>("chat_message", { message: userMessage });
            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    content: response.explanation,
                    sql: response.sql,
                    explanation: response.explanation,
                },
            ]);
            // Send generated SQL to the left panel
            if (response.sql) {
                onSqlGenerated(response.sql);
            }
        } catch (e) {
            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    content: String(e),
                    isError: true,
                },
            ]);
        } finally {
            setLoading(false);
        }
    };

    const handleClear = async () => {
        try {
            await invoke("clear_chat");
            setMessages([]);
        } catch (e) {
            console.error("Failed to clear chat:", e);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const canSend = isConnected && isConfigured;

    return (
        <div
            style={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                background: "var(--color-bg-primary)",
                borderLeft: "1px solid var(--color-border)",
            }}
        >
            {/* Header */}
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "14px 16px",
                    borderBottom: "1px solid var(--color-border)",
                }}
            >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Sparkles size={15} style={{ color: "var(--color-accent)" }} />
                    <span style={{ fontSize: 13, fontWeight: 600 }}>Magic Chat</span>
                </div>
                {messages.length > 0 && (
                    <button className="btn-ghost" onClick={handleClear} title="Clear chat">
                        <Trash2 size={13} />
                    </button>
                )}
            </div>

            {/* Messages */}
            <div
                style={{
                    flex: 1,
                    overflow: "auto",
                    padding: 16,
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                }}
            >
                {messages.length === 0 && (
                    <div
                        style={{
                            flex: 1,
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "var(--color-text-muted)",
                            textAlign: "center",
                            gap: 12,
                            padding: 20,
                        }}
                    >
                        <Sparkles size={28} style={{ opacity: 0.3 }} />
                        <div>
                            <p style={{ fontSize: 13, marginBottom: 4, fontWeight: 500 }}>Ask anything about your data</p>
                            <p style={{ fontSize: 11, lineHeight: 1.6 }}>
                                Describe what you need in English or Vietnamese:
                                <br />
                                "Show me top 10 customers by orders"
                                <br />
                                "Add a filter by region"
                                <br />
                                Generated SQL will appear in the editor
                            </p>
                        </div>
                    </div>
                )}

                {messages.map((msg, i) => (
                    <div
                        key={i}
                        className="fade-in"
                        style={{
                            display: "flex",
                            gap: 8,
                            alignItems: "flex-start",
                        }}
                    >
                        <div
                            style={{
                                width: 26,
                                height: 26,
                                borderRadius: "50%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                flexShrink: 0,
                                background: msg.role === "user" ? "var(--color-chat-user)" : "linear-gradient(135deg, var(--color-accent), #6344e0)",
                            }}
                        >
                            {msg.role === "user" ? (
                                <User size={13} color="var(--color-text-secondary)" />
                            ) : (
                                <Sparkles size={13} color="white" />
                            )}
                        </div>

                        <div
                            style={{
                                flex: 1,
                                padding: "8px 12px",
                                borderRadius: 10,
                                background: msg.role === "user" ? "var(--color-chat-user)" : msg.isError ? "var(--color-error-soft)" : "var(--color-chat-assistant)",
                                border: msg.isError ? "1px solid var(--color-error)33" : "1px solid var(--color-border-subtle)",
                                fontSize: 13,
                                lineHeight: 1.6,
                            }}
                        >
                            {msg.isError && (
                                <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--color-error)", marginBottom: 4 }}>
                                    <AlertCircle size={12} />
                                    <span style={{ fontSize: 11, fontWeight: 600 }}>Error</span>
                                </div>
                            )}
                            <p style={{ color: msg.isError ? "var(--color-error)" : "var(--color-text-primary)", margin: 0 }}>
                                {msg.content}
                            </p>
                            {msg.sql && (
                                <div
                                    style={{
                                        marginTop: 8,
                                        padding: "8px 10px",
                                        borderRadius: 6,
                                        background: "var(--color-bg-primary)",
                                        border: "1px solid var(--color-border)",
                                        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                                        fontSize: 11.5,
                                        color: "var(--color-accent-hover)",
                                        whiteSpace: "pre-wrap",
                                        overflowX: "auto",
                                    }}
                                >
                                    {msg.sql}
                                </div>
                            )}
                        </div>
                    </div>
                ))}

                {loading && (
                    <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                        <div
                            style={{
                                width: 26,
                                height: 26,
                                borderRadius: "50%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                flexShrink: 0,
                                background: "linear-gradient(135deg, var(--color-accent), #6344e0)",
                            }}
                        >
                            <Sparkles size={13} color="white" />
                        </div>
                        <div
                            style={{
                                padding: "8px 12px",
                                borderRadius: 10,
                                background: "var(--color-chat-assistant)",
                                border: "1px solid var(--color-border-subtle)",
                            }}
                        >
                            <Loader2 size={14} style={{ animation: "spin 1s linear infinite", color: "var(--color-accent)" }} />
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div
                style={{
                    padding: "12px 16px",
                    borderTop: "1px solid var(--color-border)",
                    display: "flex",
                    gap: 8,
                }}
            >
                <input
                    ref={inputRef}
                    className="input-field"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={canSend ? "Ask about your data in natural language..." : "Connect and configure to start chatting"}
                    disabled={!canSend}
                    style={{ flex: 1 }}
                />
                <button
                    className="btn-primary"
                    onClick={handleSend}
                    disabled={!input.trim() || loading || !canSend}
                    style={{ padding: "8px 14px" }}
                >
                    {loading ? (
                        <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />
                    ) : (
                        <Send size={14} />
                    )}
                </button>
            </div>
        </div>
    );
};
