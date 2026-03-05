import React, { useState, useCallback, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { load } from "@tauri-apps/plugin-store";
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
} from "lucide-react";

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
    const [testing, setTesting] = useState(false);
    const [connecting, setConnecting] = useState(false);
    const [saving, setSaving] = useState(false);
    const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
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

    const handleTestConnection = async () => {
        setTesting(true);
        setTestResult(null);
        setError(null);
        try {
            await invoke("test_connection", {
                dbType,
                connectionString,
            });
            setTestResult({ success: true, message: "Connection successful!" });
        } catch (e) {
            setTestResult({ success: false, message: String(e) });
        } finally {
            setTesting(false);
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
            setTestResult({ success: true, message: `Connected! Found ${schema.length} tables.` });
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
            setSaving(false);
            onClose();
        } catch (e) {
            setError(String(e));
            setSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div
            style={{
                position: "fixed",
                inset: 0,
                zIndex: 50,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(0,0,0,0.7)",
                backdropFilter: "blur(8px)",
            }}
            onClick={onClose}
        >
            <div
                className="fade-in"
                style={{
                    width: 560,
                    maxHeight: "85vh",
                    overflowY: "auto",
                    background: "var(--color-bg-secondary)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 16,
                    padding: 0,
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
                    }}
                >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <Settings size={18} style={{ color: "var(--color-accent)" }} />
                        <h2 style={{ fontSize: 16, fontWeight: 600 }}>Settings</h2>
                    </div>
                    <button className="btn-ghost" onClick={onClose}>
                        <X size={16} />
                    </button>
                </div>

                <div style={{ padding: "24px" }}>
                    {/* LLM Configuration */}
                    <div style={{ marginBottom: 28 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                            <Zap size={15} style={{ color: "var(--color-accent)" }} />
                            <h3 style={{ fontSize: 14, fontWeight: 600 }}>AI Model</h3>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            <div>
                                <label style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 6, display: "block" }}>
                                    Provider
                                </label>
                                <select className="select-field" value={provider} onChange={(e) => handleProviderChange(e.target.value)}>
                                    {PROVIDERS.map((p) => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 6, display: "block" }}>
                                    Model
                                </label>
                                <select className="select-field" value={model} onChange={(e) => setModel(e.target.value)}>
                                    {selectedProvider?.models.map((m) => (
                                        <option key={m} value={m}>{m}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 6, display: "block" }}>
                                    API Key
                                </label>
                                <div style={{ position: "relative" }}>
                                    <input
                                        className="input-field"
                                        type={showApiKey ? "text" : "password"}
                                        value={apiKey}
                                        onChange={(e) => setApiKey(e.target.value)}
                                        placeholder="Enter your API key..."
                                        style={{ paddingRight: 40 }}
                                    />
                                    <button
                                        className="btn-ghost"
                                        style={{ position: "absolute", right: 4, top: "50%", transform: "translateY(-50%)" }}
                                        onClick={() => setShowApiKey(!showApiKey)}
                                    >
                                        {showApiKey ? <EyeOff size={14} /> : <Eye size={14} />}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Database Configuration */}
                    <div style={{ marginBottom: 28 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                            <Database size={15} style={{ color: "var(--color-success)" }} />
                            <h3 style={{ fontSize: 14, fontWeight: 600 }}>Database Connection</h3>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            <div>
                                <label style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 6, display: "block" }}>
                                    Database Type
                                </label>
                                <select className="select-field" value={dbType} onChange={(e) => setDbType(e.target.value)}>
                                    {DB_TYPES.map((d) => (
                                        <option key={d.id} value={d.id}>{d.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 6, display: "block" }}>
                                    Connection String
                                </label>
                                <input
                                    className="input-field"
                                    type="text"
                                    value={connectionString}
                                    onChange={(e) => setConnectionString(e.target.value)}
                                    placeholder={selectedDbType?.placeholder}
                                />
                            </div>

                            <div style={{ display: "flex", gap: 8 }}>
                                <button
                                    className="btn-secondary"
                                    onClick={handleTestConnection}
                                    disabled={testing || !connectionString}
                                    style={{ flex: 1 }}
                                >
                                    {testing ? (
                                        <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />
                                    ) : (
                                        <Zap size={14} />
                                    )}
                                    Test Connection
                                </button>
                                <button
                                    className="btn-primary"
                                    onClick={handleConnectAndFetch}
                                    disabled={connecting || !connectionString}
                                    style={{ flex: 1 }}
                                >
                                    {connecting ? (
                                        <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />
                                    ) : (
                                        <Database size={14} />
                                    )}
                                    Connect & Fetch Schema
                                </button>
                            </div>

                            {testResult && (
                                <div
                                    className="fade-in"
                                    style={{
                                        padding: "10px 14px",
                                        borderRadius: 8,
                                        fontSize: 13,
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 8,
                                        background: testResult.success ? "var(--color-success-soft)" : "var(--color-error-soft)",
                                        color: testResult.success ? "var(--color-success)" : "var(--color-error)",
                                        border: `1px solid ${testResult.success ? "var(--color-success)" : "var(--color-error)"}33`,
                                    }}
                                >
                                    {testResult.success ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
                                    {testResult.message}
                                </div>
                            )}
                        </div>
                    </div>

                    {error && (
                        <div
                            className="fade-in"
                            style={{
                                padding: "10px 14px",
                                borderRadius: 8,
                                fontSize: 13,
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                                background: "var(--color-error-soft)",
                                color: "var(--color-error)",
                                border: "1px solid var(--color-error)33",
                                marginBottom: 16,
                            }}
                        >
                            <AlertCircle size={14} />
                            {error}
                        </div>
                    )}

                    {/* Save Button */}
                    <button
                        className="btn-primary"
                        onClick={handleSave}
                        disabled={saving || !apiKey}
                        style={{ width: "100%" }}
                    >
                        {saving ? (
                            <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />
                        ) : (
                            <CheckCircle size={14} />
                        )}
                        Save Configuration
                    </button>
                </div>
            </div>
        </div>
    );
};
