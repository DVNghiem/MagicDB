import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { load } from "@tauri-apps/plugin-store";
import { toast } from "sonner";
import {
    Plus,
    Pencil,
    Trash2,
    Database,
    HardDrive,
    Server,
    X,
    Check,
    Loader2,
    AlertCircle,
} from "lucide-react";
import { scaleIn } from "../animations";

/** Connection record stored in settings.json */
export interface Connection {
    id: string;
    name: string;
    dbType: "postgresql" | "mysql" | "sqlite";
    connectionString: string;
    createdAt: number;
}

export interface SidebarProps {
    activeDbId: string | null;
    onDbSelect: (id: string) => void;
    showSidebar: boolean;
    /** Called when user wants to open a full ConnectionModal (edit mode) */
    onOpenConnectionModal?: (connection?: Connection) => void;
    /** Which DB id is currently in the process of connecting */
    connectingId?: string | null;
    /** The last connection error message, keyed by connection id */
    connectionError?: string | null;
    /** Called when user clicks Retry on a failed connection */
    onRetryConnect?: (id: string) => void;
}

interface FormState {
    id: string | null;
    name: string;
    connectionString: string;
    dbType: Connection["dbType"];
}

const DB_TYPE_ICONS: Record<Connection["dbType"], React.ReactNode> = {
    postgresql: <Database size={16} />,
    mysql: <Server size={16} />,
    sqlite: <HardDrive size={16} />,
};

const DEFAULT_FORM: FormState = {
    id: null,
    name: "",
    connectionString: "",
    dbType: "postgresql",
};

function generateId(): string {
    return `conn_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

const SIDEBAR_WIDTH = 240;

export const Sidebar: React.FC<SidebarProps> = ({
    activeDbId,
    onDbSelect,
    showSidebar,
    onOpenConnectionModal,
    connectingId,
    connectionError,
    onRetryConnect,
}) => {
    const [connections, setConnections] = useState<Connection[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [form, setForm] = useState<FormState>(DEFAULT_FORM);
    const [saving, setSaving] = useState(false);
    const [testing, setTesting] = useState(false);
    const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const listRef = useRef<HTMLDivElement>(null);

    // Load connections from store on mount
    useEffect(() => {
        (async () => {
            try {
                const store = await load("settings.json", { autoSave: false, defaults: {} });
                const saved = await store.get<Connection[]>("connections");
                if (saved && Array.isArray(saved)) {
                    setConnections(saved);
                }
            } catch {
                // store not ready yet
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const persistConnections = useCallback(async (updated: Connection[]) => {
        try {
            const store = await load("settings.json", { autoSave: false, defaults: {} });
            await store.set("connections", updated);
            await store.save();
        } catch (e) {
            toast.error("Failed to save connections");
            console.error(e);
        }
    }, []);

    const handleAddClick = useCallback(() => {
        setForm(DEFAULT_FORM);
        setShowAddForm(true);
        setTestResult(null);
    }, []);

    const handleEditClick = useCallback(
        (conn: Connection, e: React.MouseEvent) => {
            e.stopPropagation();
            if (onOpenConnectionModal) {
                onOpenConnectionModal(conn);
            } else {
                // Fallback: inline edit
                setForm({
                    id: conn.id,
                    name: conn.name,
                    connectionString: conn.connectionString,
                    dbType: conn.dbType,
                });
                setShowAddForm(true);
                setTestResult(null);
            }
        },
        [onOpenConnectionModal]
    );

    const handleDeleteClick = useCallback(
        async (conn: Connection, e: React.MouseEvent) => {
            e.stopPropagation();
            if (!window.confirm(`Delete "${conn.name}"? This cannot be undone.`)) return;

            setDeletingId(conn.id);
            try {
                const updated = connections.filter((c) => c.id !== conn.id);
                await persistConnections(updated);
                setConnections(updated);
                toast.success(`"${conn.name}" deleted`);
                if (activeDbId === conn.id) {
                    onDbSelect("");
                }
            } finally {
                setDeletingId(null);
            }
        },
        [connections, activeDbId, onDbSelect, persistConnections]
    );

    const handleTestConnection = async () => {
        if (!form.connectionString.trim()) return;
        setTesting(true);
        setTestResult(null);
        try {
            // Dynamic import to avoid circular issues
            const { invoke } = await import("@tauri-apps/api/core");
            await invoke("test_connection", {
                dbType: form.dbType,
                connectionString: form.connectionString,
            });
            setTestResult({ success: true, message: "Connected!" });
        } catch (err) {
            setTestResult({ success: false, message: String(err) });
        } finally {
            setTesting(false);
        }
    };

    const handleSaveForm = async () => {
        if (!form.name.trim() || !form.connectionString.trim()) {
            toast.error("Name and connection string are required");
            return;
        }
        setSaving(true);
        try {
            const now = Date.now();
            let updated: Connection[];

            if (form.id) {
                // Edit existing
                updated = connections.map((c) =>
                    c.id === form.id
                        ? { ...c, name: form.name.trim(), dbType: form.dbType, connectionString: form.connectionString }
                        : c
                );
                toast.success("Connection updated");
            } else {
                // Add new
                const newConn: Connection = {
                    id: generateId(),
                    name: form.name.trim(),
                    dbType: form.dbType,
                    connectionString: form.connectionString,
                    createdAt: now,
                };
                updated = [...connections, newConn];
                toast.success("Connection added");
            }

            await persistConnections(updated);
            setConnections(updated);
            setShowAddForm(false);
            setForm(DEFAULT_FORM);
            setTestResult(null);
        } catch {
            toast.error("Failed to save connection");
        } finally {
            setSaving(false);
        }
    };

    const handleFormCancel = useCallback(() => {
        setShowAddForm(false);
        setForm(DEFAULT_FORM);
        setTestResult(null);
    }, []);

    // Keyboard: Escape closes form
    useEffect(() => {
        if (!showAddForm) return;
        const handler = (e: KeyboardEvent) => {
            if (e.key === "Escape") handleFormCancel();
        };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, [showAddForm, handleFormCancel]);

    const staggerItem = {
        hidden: { opacity: 0, x: -8 },
        visible: { opacity: 1, x: 0, transition: { duration: 0.2, ease: "easeOut" as const } },
    };

    return (
        <div
            className="sidebar"
            style={{ width: showSidebar ? SIDEBAR_WIDTH : 0 }}
            aria-label="Database connections"
            role="navigation"
        >
            {/* Header */}
            <div className="sidebar-header">
                <span className="sidebar-header-label">Connections</span>
                <button
                    className="btn-ghost sidebar-add-btn"
                    onClick={handleAddClick}
                    aria-label="Add connection"
                    title="Add Connection (Ctrl+Shift+N)"
                >
                    <Plus size={14} />
                </button>
            </div>

            {/* Add/Edit Form */}
            <AnimatePresence>
                {showAddForm && (
                    <motion.div
                        className="sidebar-add-form"
                        initial="hidden"
                        animate="visible"
                        exit="hidden"
                        variants={scaleIn}
                    >
                        {/* DB Type selector */}
                        <select
                            className="input-field"
                            value={form.dbType}
                            onChange={(e) => setForm((f) => ({ ...f, dbType: e.target.value as Connection["dbType"] }))}
                            style={{ height: 32, fontSize: 11 }}
                        >
                            <option value="postgresql">PostgreSQL</option>
                            <option value="mysql">MySQL</option>
                            <option value="sqlite">SQLite</option>
                        </select>

                        <input
                            className="input-field"
                            type="text"
                            placeholder="Connection name"
                            value={form.name}
                            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                            style={{ height: 32, fontSize: 11 }}
                            autoFocus
                        />

                        <input
                            className="input-field"
                            type="text"
                            placeholder={
                                form.dbType === "postgresql"
                                    ? "postgres://user:pass@host:5432/db"
                                    : form.dbType === "mysql"
                                    ? "mysql://user:pass@host:3306/db"
                                    : "/path/to/database.db"
                            }
                            value={form.connectionString}
                            onChange={(e) => setForm((f) => ({ ...f, connectionString: e.target.value }))}
                            style={{ height: 32, fontSize: 11 }}
                        />

                        {/* Test result */}
                        <AnimatePresence>
                            {testResult && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 4,
                                        fontSize: 11,
                                        color: testResult.success ? "var(--color-success)" : "var(--color-error)",
                                        padding: "2px 4px",
                                    }}
                                >
                                    {testResult.success ? <Check size={12} /> : <AlertCircle size={12} />}
                                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                        {testResult.message}
                                    </span>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="sidebar-add-form-actions">
                            <button
                                className="btn-ghost"
                                onClick={handleTestConnection}
                                disabled={testing || !form.connectionString.trim()}
                                style={{ height: 28, fontSize: 11, padding: "0 8px" }}
                            >
                                {testing ? <Loader2 size={11} style={{ animation: "spin 1s linear infinite" }} /> : null}
                                Test
                            </button>
                            <button
                                className="btn-ghost"
                                onClick={handleFormCancel}
                                style={{ height: 28, fontSize: 11, padding: "0 8px" }}
                            >
                                <X size={11} />
                            </button>
                            <button
                                className="btn-primary"
                                onClick={handleSaveForm}
                                disabled={saving || !form.name.trim() || !form.connectionString.trim()}
                                style={{ height: 28, fontSize: 11, padding: "0 12px" }}
                            >
                                {saving ? (
                                    <Loader2 size={11} style={{ animation: "spin 1s linear infinite" }} />
                                ) : (
                                    <Check size={11} />
                                )}
                                Save
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Connection List */}
            <div className="sidebar-list" ref={listRef} role="listbox" aria-label="Connections">
                {loading ? (
                    <div style={{ padding: "12px", color: "var(--color-text-muted)", fontSize: 11 }}>
                        Loading...
                    </div>
                ) : connections.length === 0 && !showAddForm ? (
                    <div className="sidebar-empty">
                        <Database size={32} className="sidebar-empty-icon" />
                        <span className="sidebar-empty-title">No connections yet</span>
                        <span className="sidebar-empty-subtitle">Click + to add one</span>
                        {/* Arrow pointing to + button */}
                        <svg
                            width="20"
                            height="24"
                            viewBox="0 0 20 24"
                            fill="none"
                            style={{ marginTop: 4, transform: "rotate(180deg)" }}
                        >
                            <path
                                d="M10 0 L10 18 M5 13 L10 18 L15 13"
                                stroke="var(--color-text-muted)"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </div>
                ) : (
                    <AnimatePresence>
                        {connections.map((conn, i) => {
                            const isActive = activeDbId === conn.id;
                            const isDeleting = deletingId === conn.id;
                            const isConnecting = connectingId === conn.id;
                            const hasError = activeDbId === conn.id && connectionError && !isConnecting;

                            return (
                                <motion.div
                                    key={conn.id}
                                    className={`sidebar-item${isActive ? " sidebar-item-active" : ""}`}
                                    variants={staggerItem}
                                    initial="hidden"
                                    animate="visible"
                                    transition={{ delay: i * 0.04 }}
                                    onClick={() => !isConnecting && onDbSelect(conn.id)}
                                    role="option"
                                    aria-selected={isActive}
                                    style={{
                                        opacity: isDeleting ? 0.4 : 1,
                                        cursor: isConnecting ? "default" : "pointer",
                                        borderLeft: isActive ? "4px solid var(--color-accent)" : "4px solid transparent",
                                    }}
                                >
                                    {/* DB type icon */}
                                    <span className="sidebar-item-icon">
                                        {DB_TYPE_ICONS[conn.dbType] ?? <Database size={16} />}
                                    </span>

                                    {/* Name */}
                                    <span className="sidebar-item-name">{conn.name}</span>

                                    {/* Status dot / spinner */}
                                    {isConnecting ? (
                                        <motion.span
                                            animate={{ rotate: 360 }}
                                            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                                            style={{ display: "flex", alignItems: "center" }}
                                        >
                                            <Loader2 size={10} />
                                        </motion.span>
                                    ) : (
                                        <motion.span
                                            className={`sidebar-item-status sidebar-item-status--${
                                                isActive ? "connected" : "disconnected"
                                            }`}
                                            animate={isActive ? { scale: [1, 1.15, 1] } : {}}
                                            transition={isActive ? { repeat: Infinity, duration: 2 } : {}}
                                        />
                                    )}

                                    {/* Action buttons */}
                                    <span className="sidebar-item-actions">
                                        <button
                                            className="sidebar-item-action-btn"
                                            onClick={(e) => handleEditClick(conn, e)}
                                            aria-label={`Edit ${conn.name}`}
                                            title="Edit"
                                        >
                                            <Pencil size={14} />
                                        </button>
                                        <button
                                            className="sidebar-item-action-btn sidebar-item-action-btn--delete"
                                            onClick={(e) => handleDeleteClick(conn, e)}
                                            aria-label={`Delete ${conn.name}`}
                                            title="Delete"
                                            disabled={isDeleting}
                                        >
                                            {isDeleting ? (
                                                <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />
                                            ) : (
                                                <Trash2 size={14} />
                                            )}
                                        </button>
                                    </span>

                                    {/* Connection error message */}
                                    <AnimatePresence>
                                        {hasError && (
                                            <motion.div
                                                className="sidebar-connection-error"
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: "auto" }}
                                                exit={{ opacity: 0, height: 0 }}
                                                style={{
                                                    position: "absolute",
                                                    top: "100%",
                                                    left: 0,
                                                    right: 0,
                                                    zIndex: 10,
                                                    background: "var(--color-bg-secondary)",
                                                    border: "1px solid var(--color-error)",
                                                    borderRadius: "var(--radius-md)",
                                                    padding: "6px 8px",
                                                    fontSize: 11,
                                                    color: "var(--color-error)",
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    gap: 4,
                                                }}
                                            >
                                                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                                    Connection failed: {connectionError}
                                                </span>
                                                {onRetryConnect && (
                                                    <button
                                                        className="btn-ghost"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            onRetryConnect(conn.id);
                                                        }}
                                                        style={{ height: 22, fontSize: 11, padding: "0 6px", alignSelf: "flex-start" }}
                                                    >
                                                        <Loader2 size={10} style={{ marginRight: 4 }} />
                                                        Retry
                                                    </button>
                                                )}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                )}
            </div>
        </div>
    );
};
