import React, { useState, useRef, useEffect, useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";
import { motion, AnimatePresence } from "framer-motion";
import {
    Send,
    Loader2,
    Trash2,
    Sparkles,
    User,
    AlertCircle,
    Copy,
    Check,
    Database,
} from "lucide-react";
import { slideUp } from "../animations";
import { toast } from "sonner";

interface LlmResponse {
    sql: string;
    explanation: string;
}

interface Message {
    id: string;
    role: "user" | "assistant";
    content: string;
    sql?: string;
    explanation?: string;
    isError?: boolean;
}

interface MagicChatProps {
    isConnected: boolean;
    isConfigured: boolean;
    activeDbId: string | null;
    connectionName: string | null;
    onSqlGenerated: (sql: string) => void;
}

const EXAMPLE_PROMPTS = [
    "Show me all tables",
    "What databases can I connect to?",
    "Count rows in each table",
];

export const MagicChat: React.FC<MagicChatProps> = ({
    isConnected,
    isConfigured,
    activeDbId: _activeDbId, // accepted for future LLM context passing; backend does not yet accept DB id param
    connectionName,
    onSqlGenerated,
}) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Auto-scroll to bottom when messages change
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    // Auto-grow textarea
    const handleInputChange = useCallback(
        (e: React.ChangeEvent<HTMLTextAreaElement>) => {
            setInput(e.target.value);
            const ta = e.target;
            ta.style.height = "auto";
            ta.style.height = `${Math.min(ta.scrollHeight, 120)}px`;
        },
        []
    );

    const handleSend = async () => {
        if (!input.trim() || loading) return;

        const userMessage = input.trim();
        setInput("");
        // Reset textarea height
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
        }

        const newUserMessage: Message = {
            id: crypto.randomUUID(),
            role: "user",
            content: userMessage,
        };

        setMessages((prev) => [...prev, newUserMessage]);
        setLoading(true);

        try {
            const isFirstMessage =
                messages.filter((m) => m.role === "user").length === 0;
            const response = isFirstMessage
                ? await invoke<LlmResponse>("generate_sql", {
                      prompt: userMessage,
                  })
                : await invoke<LlmResponse>("chat_message", {
                      message: userMessage,
                  });

            const assistantMessage: Message = {
                id: crypto.randomUUID(),
                role: "assistant",
                content: response.explanation,
                sql: response.sql,
                explanation: response.explanation,
            };

            setMessages((prev) => [...prev, assistantMessage]);

            if (response.sql) {
                onSqlGenerated(response.sql);
            }
        } catch (e) {
            const errorMessage: Message = {
                id: crypto.randomUUID(),
                role: "assistant",
                content: String(e),
                isError: true,
            };
            setMessages((prev) => [...prev, errorMessage]);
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

    const handleExampleClick = (prompt: string) => {
        setInput(prompt);
        if (textareaRef.current) {
            textareaRef.current.focus();
        }
    };

    const handleCopySql = async (sql: string) => {
        try {
            await navigator.clipboard.writeText(sql);
            toast.success("Copied to clipboard", {
                icon: <Check size={14} />,
                duration: 2000,
            });
        } catch {
            toast.error("Failed to copy");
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
            }}
        >
            {/* Header */}
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0 16px",
                    height: 48,
                    borderBottom: "1px solid var(--color-border)",
                    flexShrink: 0,
                }}
            >
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                    }}
                >
                    <Sparkles
                        size={15}
                        style={{ color: "var(--color-accent)" }}
                    />
                    <span
                        style={{
                            fontSize: 13,
                            fontWeight: 600,
                            color: "var(--color-text-primary)",
                        }}
                    >
                        MagicChat
                    </span>
                    {connectionName && (
                        <span
                            style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 4,
                                padding: "2px 8px",
                                borderRadius: "var(--radius-full, 9999px)",
                                background: "var(--color-bg-tertiary)",
                                border: "1px solid var(--color-border)",
                                fontSize: 11,
                                color: "var(--color-text-muted)",
                                fontWeight: 400,
                            }}
                        >
                            <Database size={10} />
                            {connectionName}
                        </span>
                    )}
                </div>
                {messages.length > 0 && (
                    <button
                        className="btn-ghost"
                        onClick={handleClear}
                        title="Clear chat"
                        style={{ fontSize: 12 }}
                    >
                        <Trash2 size={13} />
                        Clear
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
                    gap: "var(--space-4, 16px)",
                }}
            >
                {/* Empty state */}
                <AnimatePresence mode="wait">
                    {messages.length === 0 && (
                        <motion.div
                            key="empty-state"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            style={{
                                flex: 1,
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                textAlign: "center",
                                padding: 20,
                                maxWidth: 320,
                                margin: "0 auto",
                                width: "100%",
                            }}
                        >
                            <Sparkles
                                size={28}
                                style={{ opacity: 0.3, marginBottom: 12 }}
                            />
                            <p
                                style={{
                                    fontSize: 13,
                                    fontWeight: 500,
                                    color: "var(--color-text-secondary)",
                                    marginBottom: 4,
                                }}
                            >
                                Ask anything about your data
                            </p>
                            <p
                                style={{
                                    fontSize: 11,
                                    lineHeight: 1.6,
                                    color: "var(--color-text-muted)",
                                    marginBottom: 20,
                                }}
                            >
                                Describe what you need in natural language
                            </p>
                            <div
                                style={{
                                    display: "flex",
                                    flexWrap: "wrap",
                                    gap: 8,
                                    justifyContent: "center",
                                }}
                            >
                                {EXAMPLE_PROMPTS.map((prompt) => (
                                    <button
                                        key={prompt}
                                        onClick={() => handleExampleClick(prompt)}
                                        style={{
                                            padding: "6px 14px",
                                            background:
                                                "var(--color-bg-tertiary)",
                                            border: "1px solid var(--color-border)",
                                            borderRadius: "var(--radius-full, 9999px)",
                                            fontSize: 12,
                                            fontWeight: 500,
                                            color: "var(--color-text-secondary)",
                                            cursor: "pointer",
                                            transition:
                                                "all var(--duration-normal, 150ms) var(--ease-out, ease)",
                                            fontFamily:
                                                "var(--font-sans)",
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.background =
                                                "var(--color-bg-hover)";
                                            e.currentTarget.style.color =
                                                "var(--color-text-primary)";
                                            e.currentTarget.style.borderColor =
                                                "var(--color-accent)";
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.background =
                                                "var(--color-bg-tertiary)";
                                            e.currentTarget.style.color =
                                                "var(--color-text-secondary)";
                                            e.currentTarget.style.borderColor =
                                                "var(--color-border)";
                                        }}
                                    >
                                        {prompt}
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Message list */}
                <AnimatePresence initial={false}>
                    {messages.map((msg) => (
                        <MessageBubble
                            key={msg.id}
                            message={msg}
                            onCopySql={handleCopySql}
                        />
                    ))}
                </AnimatePresence>

                {/* Typing indicator */}
                <AnimatePresence>
                    {loading && <TypingIndicator key="typing" />}
                </AnimatePresence>

                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div
                style={{
                    padding: "var(--space-4, 16px)",
                    borderTop: "1px solid var(--color-border)",
                    display: "flex",
                    gap: 8,
                    alignItems: "flex-end",
                    background: "var(--color-bg-secondary)",
                }}
            >
                <textarea
                    ref={textareaRef}
                    className="input-field"
                    value={input}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    placeholder={
                        canSend
                            ? "Ask about your data in natural language..."
                            : "Connect and configure to start chatting"
                    }
                    disabled={!canSend}
                    rows={1}
                    style={{
                        flex: 1,
                        resize: "none",
                        minHeight: 44,
                        maxHeight: 120,
                        lineHeight: 1.5,
                        padding: "10px 14px",
                    }}
                />
                <button
                    className="btn-primary"
                    onClick={handleSend}
                    disabled={!input.trim() || loading || !canSend}
                    style={{
                        padding: "10px 18px",
                        height: 44,
                        flexShrink: 0,
                    }}
                    aria-label="Send message"
                >
                    {loading ? (
                        <Loader2
                            size={14}
                            style={{
                                animation: "spin 1s linear infinite",
                            }}
                        />
                    ) : (
                        <Send size={14} />
                    )}
                </button>
            </div>
        </div>
    );
};

// ── Message Bubble ──────────────────────────────────────────────────────────

interface MessageBubbleProps {
    message: Message;
    onCopySql: (sql: string) => void;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({
    message,
    onCopySql,
}) => {
    const [copied, setCopied] = useState(false);
    const isUser = message.role === "user";

    const handleCopy = async () => {
        if (!message.sql) return;
        await onCopySql(message.sql);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <motion.div
            variants={slideUp}
            initial="hidden"
            animate="visible"
            style={{
                display: "flex",
                flexDirection: isUser ? "row-reverse" : "row",
                gap: 8,
                alignItems: "flex-start",
            }}
        >
            {/* Avatar */}
            <div
                style={{
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    marginTop: 2,
                    background: isUser
                        ? "var(--color-chat-user)"
                        : "linear-gradient(135deg, var(--color-accent), #6344e0)",
                }}
            >
                {isUser ? (
                    <User
                        size={13}
                        color="var(--color-text-secondary)"
                    />
                ) : (
                    <Sparkles size={13} color="white" />
                )}
            </div>

            {/* Bubble */}
            <div
                style={{
                    maxWidth: isUser ? "75%" : "85%",
                    padding: "var(--space-2, 8px) var(--space-3, 12px)",
                    borderRadius: isUser
                        ? "16px 16px 4px 16px"
                        : "16px 16px 16px 4px",
                    background: isUser
                        ? "var(--color-chat-user)"
                        : message.isError
                          ? "var(--color-error-soft)"
                          : "var(--color-chat-assistant)",
                    border: message.isError
                        ? "1px solid var(--color-error)33"
                        : "1px solid var(--color-border-subtle)",
                    fontSize: 13,
                    lineHeight: 1.6,
                    color: message.isError
                        ? "var(--color-error)"
                        : "var(--color-text-primary)",
                }}
            >
                {message.isError && (
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                            color: "var(--color-error)",
                            marginBottom: 4,
                        }}
                    >
                        <AlertCircle size={12} />
                        <span
                            style={{
                                fontSize: 11,
                                fontWeight: 600,
                            }}
                        >
                            Error
                        </span>
                    </div>
                )}
                <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>
                    {message.content}
                </p>

                {/* SQL block */}
                {message.sql && (
                    <div className="sql-block-wrapper">
                        <div className="sql-block">{message.sql}</div>
                        <button
                            className={`copy-btn${copied ? " copied" : ""}`}
                            onClick={handleCopy}
                            aria-label="Copy SQL"
                        >
                            {copied ? (
                                <>
                                    <Check size={11} />
                                    Copied!
                                </>
                            ) : (
                                <>
                                    <Copy size={11} />
                                    Copy
                                </>
                            )}
                        </button>
                    </div>
                )}
            </div>
        </motion.div>
    );
};

// ── Typing Indicator ───────────────────────────────────────────────────────

const TypingIndicator: React.FC = () => (
    <motion.div
        variants={slideUp}
        initial="hidden"
        animate="visible"
        style={{
            display: "flex",
            gap: 8,
            alignItems: "flex-start",
        }}
    >
        <div
            style={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                background:
                    "linear-gradient(135deg, var(--color-accent), #6344e0)",
            }}
        >
            <Sparkles size={13} color="white" />
        </div>
        <div
            style={{
                padding: "var(--space-2, 8px) var(--space-3, 12px)",
                borderRadius: "16px 16px 16px 4px",
                background: "var(--color-chat-assistant)",
                border: "1px solid var(--color-border-subtle)",
                display: "flex",
                alignItems: "center",
                gap: 6,
            }}
        >
            <span
                style={{
                    fontSize: 12,
                    color: "var(--color-text-muted)",
                    fontStyle: "italic",
                }}
            >
                MagicDB is thinking…
            </span>
            <div
                style={{
                    display: "flex",
                    gap: 4,
                    alignItems: "center",
                }}
            >
                {[0, 1, 2].map((i) => (
                    <span
                        key={i}
                        className="typing-dot"
                        style={{
                            display: "block",
                            width: 6,
                            height: 6,
                            borderRadius: "50%",
                            background: "var(--color-text-muted)",
                        }}
                    />
                ))}
            </div>
        </div>
    </motion.div>
);
