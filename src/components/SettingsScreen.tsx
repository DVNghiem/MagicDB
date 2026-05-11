import React, { useState, useCallback, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { load } from "@tauri-apps/plugin-store";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
    Settings,
    Database,
    Zap,
    X,
    Eye,
    EyeOff,
    CheckCircle,
    Loader2,
    AlertCircle,
    Clipboard,
} from "lucide-react";
import { scaleIn } from "../animations";

interface TableSchema {
    table_name: string;
    columns: { column_name: string; data_type: string; is_nullable: boolean }[];
}

interface SettingsScreenProps {
    isOpen: boolean;
    onClose: () => void;
    onConnected: (schema: TableSchema[]) => void;
    onConfigSaved: () => void;
}

const PROVIDERS = [
    { id: "openai", name: "OpenAI", models: ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo", "gpt-3.5-turbo"] },
    { id: "anthropic", name: "Anthropic", models: ["claude-sonnet-4-20250514", "claude-3-5-sonnet-20241022", "claude-3-haiku-20240307"] },
    { id: "google", name: "Google Gemini", models: ["gemini-2.0-flash", "gemini-1.5-pro", "gemini-1.5-flash"] },
    { id: "deepseek", name: "DeepSeek", models: ["deepseek-coder", "deepseek-chat"] },
    { id: "groq", name: "Groq", models: ["llama-3.3-70b-versatile", "mixtral-8x7b-32768"] },
];

const DB_TYPES = [
    { id: "postgresql", name: "PostgreSQL", placeholder: "postgres://user:password@localhost:5432/dbname" },
    { id: "mysql", name: "MySQL", placeholder: "mysql://user:password@localhost:3306/dbname" },
    { id: "sqlite", name: "SQLite", placeholder: "/path/to/database.db" },
];

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
    isOpen,
    onClose,
    onConnected,
    onConfigSaved,
}) => {
    const [provider, setProvider] = useState("openai");
    const [model, setModel] = useState("gpt-4o");
    const [apiKey, setApiKey] = useState("");
    const [showApiKey, setShowApiKey] = useState(false);
    const [dbType, setDbType] = useState("postgresql");
    const [connectionString, setConnectionString] = useState("");
    const [testingDb, setTestingDb] = useState(false);
    const [testingAi, setTestingAi] = useState(false);
    const [connecting, setConnecting] = useState(false);
    const [saving, setSaving] = useState(false);
    const [dbTestResult, setDbTestResult] = useState<{ success: boolean; message: string } | null>(null);
    const [aiTestResult, setAiTestResult] = useState<{ success: boolean; message: string } | null>(null);
    const [error, setError] = useState<string | null>(null);

    const selectedProvider = PROVIDERS.find((p) => p.id === provider);
    const selectedDbType = DB_TYPES.find((d) => d.id === dbType);

    // Load saved settings from store on open
    useEffect(() => {
        if (!isOpen) return;
        (async () => {
            try {
                const store = await load("settings.json", { autoSave: false, defaults: {} });
                const savedProvider = await store.get<string>("provider");
                const savedModel = await store.get<string>("model");
                const savedApiKey = await store.get<string>("apiKey");
                const savedDbType = await store.get<string>("dbType");
                const savedConnStr = await store.get<string>("connectionString");
                if (savedProvider) setProvider(savedProvider);
                if (savedModel) setModel(savedModel);
                if (savedApiKey) setApiKey(savedApiKey);
                if (savedDbType) setDbType(savedDbType);
                if (savedConnStr) setConnectionString(savedConnStr);
            } catch {
                // No saved settings yet, use defaults
            }
        })();
    }, [isOpen]);

    const handleProviderChange = useCallback((newProvider: string) => {
        setProvider(newProvider);
        const p = PROVIDERS.find((p) => p.id === newProvider);
        if (p && p.models.length > 0) {
            setModel(p.models[0]);
        }
    }, []);

    const handleTestDbConnection = async () => {
        setTestingDb(true);
        setDbTestResult(null);
        setError(null);
        try {
            await invoke("test_connection", {
                dbType,
                connectionString,
            });
            setDbTestResult({ success: true, message: "Connected" });
        } catch (e) {
            setDbTestResult({ success: false, message: String(e) });
        } finally {
            setTestingDb(false);
        }
    };

    const handleTestAiConnection = async () => {
        setTestingAi(true);
        setAiTestResult(null);
        setError(null);
        try {
            await invoke("test_llm_connection", {
                provider,
                model,
                apiKey,
            });
            setAiTestResult({ success: true, message: "Connected" });
        } catch (e) {
            setAiTestResult({ success: false, message: String(e) });
        } finally {
            setTestingAi(false);
        }
    };

    const handleConnectAndFetch = async () => {
        setConnecting(true);
        setError(null);
        try {
            const schema = await invoke<TableSchema[]>("connect_database", {
                dbType,
                connectionString,
            });
            onConnected(schema);
            setDbTestResult({ success: true, message: `Connected! Found ${schema.length} tables.` });
        } catch (e) {
            setError(String(e));
        } finally {
            setConnecting(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        setError(null);
        try {
            await invoke("save_llm_config", { provider, model, apiKey });
            // Persist to store
            const store = await load("settings.json", { autoSave: false, defaults: {} });
            await store.set("provider", provider);
            await store.set("model", model);
            await store.set("apiKey", apiKey);
            await store.set("dbType", dbType);
            await store.set("connectionString", connectionString);
            await store.save();
            onConfigSaved();
            toast.success("Settings saved successfully");
            setTimeout(() => {
                onClose();
            }, 400);
        } catch (e) {
            setError(String(e));
            toast.error(`Failed to save: ${e}`);
        } finally {
            setSaving(false);
        }
    };

    const handlePasteApiKey = async () => {
        try {
            const text = await navigator.clipboard.readText();
            setApiKey(text);
        } catch {
            // Clipboard access denied
        }
    };

    if (!isOpen) return null;

    return (
        <div
            className="backdrop-settings"
            role="presentation"
            style={{
                position: "fixed",
                inset: 0,
                zIndex: 50,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(0,0,0,0.6)",
                backdropFilter: "blur(8px)",
            }}
            onClick={onClose}
        >
            <motion.div
                className="settings-card"
                variants={scaleIn}
                initial="hidden"
                animate="visible"
                exit="hidden"
                style={{
                    width: 560,
                    maxHeight: "85vh",
                    display: "flex",
                    flexDirection: "column",
                    background: "var(--color-bg-secondary)",
                    border: "1px solid var(--color-border)",
                    borderRadius: "var(--radius-2xl, 16px)",
                    boxShadow: "var(--shadow-lg)",
                    overflow: "hidden",
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "20px 24px",
                        borderBottom: "1px solid var(--color-border)",
                        flexShrink: 0,
                    }}
                >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <Settings size={18} style={{ color: "var(--color-accent)" }} />
                        <h2 style={{ fontSize: "var(--text-lg, 18px)", fontWeight: 700 }}>Settings</h2>
                    </div>
                    <button
                        className="btn-ghost"
                        onClick={onClose}
                        aria-label="Close settings"
                        style={{ width: 32, height: 32, borderRadius: 6 }}
                    >
                        <X size={16} />
                    </button>
                </div>

                {/* Scrollable Content */}
                <div
                    style={{
                        padding: "24px",
                        overflowY: "auto",
                        flexGrow: 1,
                        display: "flex",
                        flexDirection: "column",
                        gap: 28,
                    }}
                >
                    {/* AI Configuration Section */}
                    <section>
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                                marginBottom: 20,
                            }}
                        >
                            <Zap size={16} style={{ color: "var(--color-accent)" }} />
                            <h3
                                style={{
                                    fontSize: "var(--text-lg, 18px)",
                                    fontWeight: 700,
                                    color: "var(--color-text-primary)",
                                }}
                            >
                                AI Configuration
                            </h3>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                            {/* Provider */}
                            <div>
                                <label
                                    style={{
                                        display: "block",
                                        fontSize: "var(--text-sm, 12.5px)",
                                        fontWeight: 500,
                                        color: "var(--color-text-secondary)",
                                        marginBottom: 8,
                                    }}
                                >
                                    Provider
                                </label>
                                <select
                                    className="select-field"
                                    value={provider}
                                    onChange={(e) => handleProviderChange(e.target.value)}
                                    style={{ width: "100%", height: 40 }}
                                >
                                    {PROVIDERS.map((p) => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Model */}
                            <div>
                                <label
                                    style={{
                                        display: "block",
                                        fontSize: "var(--text-sm, 12.5px)",
                                        fontWeight: 500,
                                        color: "var(--color-text-secondary)",
                                        marginBottom: 8,
                                    }}
                                >
                                    Model
                                </label>
                                <select
                                    className="select-field"
                                    value={model}
                                    onChange={(e) => setModel(e.target.value)}
                                    style={{ width: "100%", height: 40 }}
                                >
                                    {selectedProvider?.models.map((m) => (
                                        <option key={m} value={m}>{m}</option>
                                    ))}
                                </select>
                            </div>

                            {/* API Key */}
                            <div>
                                <label
                                    style={{
                                        display: "block",
                                        fontSize: "var(--text-sm, 12.5px)",
                                        fontWeight: 500,
                                        color: "var(--color-text-secondary)",
                                        marginBottom: 8,
                                    }}
                                >
                                    API Key
                                </label>
                                <div style={{ position: "relative", display: "flex", gap: 8 }}>
                                    <div style={{ position: "relative", flex: 1 }}>
                                        <input
                                            className="input-field"
                                            type={showApiKey ? "text" : "password"}
                                            value={apiKey}
                                            onChange={(e) => setApiKey(e.target.value)}
                                            placeholder="Enter your API key..."
                                            style={{
                                                paddingRight: 88,
                                                height: 40,
                                                width: "100%",
                                            }}
                                        />
                                        <div
                                            style={{
                                                position: "absolute",
                                                right: 8,
                                                top: "50%",
                                                transform: "translateY(-50%)",
                                                display: "flex",
                                                gap: 4,
                                            }}
                                        >
                                            <button
                                                className="btn-ghost"
                                                onClick={handlePasteApiKey}
                                                aria-label="Paste API key"
                                                style={{ width: 28, height: 28, borderRadius: 4 }}
                                                title="Paste from clipboard"
                                            >
                                                <Clipboard size={14} />
                                            </button>
                                            <button
                                                className="btn-ghost"
                                                onClick={() => setShowApiKey(!showApiKey)}
                                                aria-label={showApiKey ? "Hide API key" : "Show API key"}
                                                style={{ width: 28, height: 28, borderRadius: 4 }}
                                            >
                                                {showApiKey ? <EyeOff size={14} /> : <Eye size={14} />}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Test AI Connection */}
                            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                <button
                                    className="btn-secondary"
                                    onClick={handleTestAiConnection}
                                    disabled={testingAi || !apiKey}
                                    style={{
                                        height: 32,
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: 6,
                                        padding: "0 12px",
                                        fontSize: 12,
                                        transition: "all 150ms ease-out",
                                    }}
                                >
                                    {testingAi ? (
                                        <Loader2 size={12} style={{ animation: "spin 1s linear infinite" }} />
                                    ) : (
                                        <Zap size={12} />
                                    )}
                                    Test Connection
                                </button>

                                {aiTestResult && (
                                    <motion.div
                                        initial={{ opacity: 0, x: -8 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 6,
                                            padding: "4px 10px",
                                            borderRadius: "var(--radius-full, 9999px)",
                                            fontSize: 12,
                                            fontWeight: 500,
                                            background: aiTestResult.success
                                                ? "var(--color-success-soft)"
                                                : "var(--color-error-soft)",
                                            color: aiTestResult.success
                                                ? "var(--color-success)"
                                                : "var(--color-error)",
                                            border: `1px solid ${aiTestResult.success
                                                ? "rgba(52, 211, 153, 0.2)"
                                                : "rgba(248, 113, 113, 0.2)"}`,
                                        }}
                                    >
                                        {aiTestResult.success ? (
                                            <CheckCircle size={12} />
                                        ) : (
                                            <AlertCircle size={12} />
                                        )}
                                        {aiTestResult.message}
                                    </motion.div>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Database Configuration Section */}
                    <section>
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                                marginBottom: 20,
                            }}
                        >
                            <Database size={16} style={{ color: "var(--color-success)" }} />
                            <h3
                                style={{
                                    fontSize: "var(--text-lg, 18px)",
                                    fontWeight: 700,
                                    color: "var(--color-text-primary)",
                                }}
                            >
                                Database Connection
                            </h3>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                            {/* Database Type */}
                            <div>
                                <label
                                    style={{
                                        display: "block",
                                        fontSize: "var(--text-sm, 12.5px)",
                                        fontWeight: 500,
                                        color: "var(--color-text-secondary)",
                                        marginBottom: 8,
                                    }}
                                >
                                    Database Type
                                </label>
                                <select
                                    className="select-field"
                                    value={dbType}
                                    onChange={(e) => setDbType(e.target.value)}
                                    style={{ width: "100%", height: 40 }}
                                >
                                    {DB_TYPES.map((d) => (
                                        <option key={d.id} value={d.id}>{d.name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Connection String */}
                            <div>
                                <label
                                    style={{
                                        display: "block",
                                        fontSize: "var(--text-sm, 12.5px)",
                                        fontWeight: 500,
                                        color: "var(--color-text-secondary)",
                                        marginBottom: 8,
                                    }}
                                >
                                    Connection String
                                </label>
                                <textarea
                                    className="input-field"
                                    value={connectionString}
                                    onChange={(e) => setConnectionString(e.target.value)}
                                    placeholder={selectedDbType?.placeholder}
                                    style={{
                                        width: "100%",
                                        minHeight: 80,
                                        resize: "vertical",
                                        fontFamily: "var(--font-mono)",
                                        fontSize: 12,
                                    }}
                                    rows={3}
                                />
                            </div>

                            {/* Test & Connect Buttons */}
                            <div style={{ display: "flex", gap: 12 }}>
                                <button
                                    className="btn-secondary"
                                    onClick={handleTestDbConnection}
                                    disabled={testingDb || !connectionString}
                                    style={{
                                        flex: 1,
                                        height: 32,
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        gap: 6,
                                        fontSize: 12,
                                        transition: "all 150ms ease-out",
                                    }}
                                >
                                    {testingDb ? (
                                        <Loader2 size={12} style={{ animation: "spin 1s linear infinite" }} />
                                    ) : (
                                        <Zap size={12} />
                                    )}
                                    Test Connection
                                </button>
                                <button
                                    className="btn-primary"
                                    onClick={handleConnectAndFetch}
                                    disabled={connecting || !connectionString}
                                    style={{
                                        flex: 1,
                                        height: 32,
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        gap: 6,
                                        fontSize: 12,
                                        transition: "all 150ms ease-out",
                                    }}
                                >
                                    {connecting ? (
                                        <Loader2 size={12} style={{ animation: "spin 1s linear infinite" }} />
                                    ) : (
                                        <Database size={12} />
                                    )}
                                    Connect & Fetch Schema
                                </button>
                            </div>

                            {/* DB Test Result */}
                            {dbTestResult && (
                                <motion.div
                                    initial={{ opacity: 0, y: -8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 8,
                                        padding: "10px 14px",
                                        borderRadius: 8,
                                        fontSize: 13,
                                        background: dbTestResult.success
                                            ? "var(--color-success-soft)"
                                            : "var(--color-error-soft)",
                                        color: dbTestResult.success
                                            ? "var(--color-success)"
                                            : "var(--color-error)",
                                        border: `1px solid ${dbTestResult.success
                                            ? "rgba(52, 211, 153, 0.2)"
                                            : "rgba(248, 113, 113, 0.2)"}`,
                                    }}
                                >
                                    {dbTestResult.success ? (
                                        <CheckCircle size={14} />
                                    ) : (
                                        <AlertCircle size={14} />
                                    )}
                                    {dbTestResult.message}
                                </motion.div>
                            )}
                        </div>
                    </section>

                    {/* Error Banner */}
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                                padding: "10px 14px",
                                borderRadius: 8,
                                fontSize: 13,
                                background: "var(--color-error-soft)",
                                color: "var(--color-error)",
                                border: "1px solid rgba(248, 113, 113, 0.2)",
                            }}
                        >
                            <AlertCircle size={14} />
                            {error}
                        </motion.div>
                    )}
                </div>

                {/* Sticky Footer */}
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "flex-end",
                        gap: 12,
                        padding: "16px 24px",
                        borderTop: "1px solid var(--color-border)",
                        background: "var(--color-bg-secondary)",
                        flexShrink: 0,
                    }}
                >
                    <button className="btn-ghost" onClick={onClose}>
                        Cancel
                    </button>
                    <button
                        className="btn-primary"
                        onClick={handleSave}
                        disabled={saving || !apiKey}
                        style={{
                            minWidth: 120,
                            height: 40,
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 8,
                            transition: "all 150ms ease-out",
                        }}
                    >
                        {saving ? (
                            <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />
                        ) : (
                            <CheckCircle size={14} />
                        )}
                        Save
                    </button>
                </div>
            </motion.div>
        </div>
    );
};