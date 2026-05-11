import React, { useState, useCallback, useRef, useImperativeHandle, forwardRef } from "react";
import { invoke } from "@tauri-apps/api/core";
import { motion, AnimatePresence } from "framer-motion";
import {
    Copy,
    Download,
    Search,
    ChevronUp,
    ChevronDown,
    ArrowUpDown,
    CheckCircle,
    AlertCircle,
    FileCode2,
    Database,
} from "lucide-react";
import { staggerContainer, staggerItem } from "../animations";

interface QueryResult {
    columns: string[];
    rows: (string | number | boolean | null)[][];
    row_count: number;
    execution_time_ms: number;
}

export interface QueryWorkspaceHandle {
    execute: () => void;
    focusEditor: () => void;
}

interface QueryWorkspaceProps {
    isConnected: boolean;
    isConfigured: boolean;
    activeDbId: string | null;
    connectionName: string | null;
    sql: string;
    onSqlChange: (sql: string) => void;
}

export const QueryWorkspace = forwardRef<QueryWorkspaceHandle, QueryWorkspaceProps>(({
    isConnected,
    activeDbId,
    connectionName,
    sql,
    onSqlChange,
}, ref) => {
    const [results, setResults] = useState<QueryResult | null>(null);
    const [executing, setExecuting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const [sortCol, setSortCol] = useState<number | null>(null);
    const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
    const [filterText, setFilterText] = useState("");
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useImperativeHandle(ref, () => ({
        execute: () => {
            if (sql.trim() && isConnected) {
                executeQuery(sql);
            }
        },
        focusEditor: () => {
            textareaRef.current?.focus();
        },
    }), [sql, isConnected]);

    const executeQuery = async (query: string) => {
        if (!query.trim()) return;
        setExecuting(true);
        setError(null);
        try {
            const result = await invoke<QueryResult>("execute_sql", { sql: query });
            setResults(result);
        } catch (e) {
            setError(String(e));
        } finally {
            setExecuting(false);
        }
    };

    const handleExecute = () => {
        if (sql.trim()) executeQuery(sql);
    };

    const handleCopy = useCallback(() => {
        navigator.clipboard.writeText(sql);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }, [sql]);

    const handleExportCsv = () => {
        if (!results) return;
        const header = results.columns.join(",");
        const rows = results.rows
            .map((row) =>
                row
                    .map((val) => {
                        if (val === null) return "";
                        const str = String(val);
                        return str.includes(",") || str.includes('"')
                            ? `"${str.replace(/"/g, '""')}"`
                            : str;
                    })
                    .join(",")
            )
            .join("\n");
        const csv = `${header}\n${rows}`;
        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "query_results.csv";
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
            e.preventDefault();
            handleExecute();
        }
    };

    const handleSort = (colIndex: number) => {
        if (sortCol === colIndex) {
            setSortDir(sortDir === "asc" ? "desc" : "asc");
        } else {
            setSortCol(colIndex);
            setSortDir("asc");
        }
    };

    // Sort and filter rows
    let displayRows = results?.rows || [];
    if (filterText && results) {
        displayRows = displayRows.filter((row) =>
            row.some((val) => String(val ?? "").toLowerCase().includes(filterText.toLowerCase()))
        );
    }
    if (sortCol !== null && results) {
        displayRows = [...displayRows].sort((a, b) => {
            const va = a[sortCol!];
            const vb = b[sortCol!];
            if (va === null) return 1;
            if (vb === null) return -1;
            if (typeof va === "number" && typeof vb === "number") {
                return sortDir === "asc" ? va - vb : vb - va;
            }
            const cmp = String(va).localeCompare(String(vb));
            return sortDir === "asc" ? cmp : -cmp;
        });
    }

    return (
        <div
            style={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                padding: 20,
                gap: 12,
                overflow: "hidden",
            }}
        >
            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <FileCode2 size={16} style={{ color: "var(--color-accent)" }} />
                    <h2 style={{ fontSize: 15, fontWeight: 700, letterSpacing: "-0.02em" }}>
                        SQL Editor
                    </h2>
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
                <div style={{ display: "flex", gap: 4 }}>
                    <button className="btn-ghost" onClick={handleCopy} title="Copy SQL" disabled={!sql}>
                        {copied ? <CheckCircle size={13} color="var(--color-success)" /> : <Copy size={13} />}
                    </button>
                </div>
            </div>

            {/* SQL Editor Area */}
            <div style={{ position: "relative" }}>
                <textarea
                    ref={textareaRef}
                    value={sql}
                    onChange={(e) => onSqlChange(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={"Write SQL here or use Magic Chat to generate queries..."}
                    style={{
                        minHeight: 120,
                        maxHeight: 250,
                        width: "100%",
                        resize: "vertical",
                        padding: "12px 14px",
                        background: "var(--color-bg-tertiary)",
                        border: "1px solid var(--color-border)",
                        borderRadius: "var(--radius-lg, 8px)",
                        color: "var(--color-text-primary)",
                        fontFamily: "var(--font-mono, 'JetBrains Mono', monospace)",
                        fontSize: "var(--text-sm, 12.5px)",
                        lineHeight: 1.5,
                        outline: "none",
                        transition: "border-color 0.15s ease, box-shadow 0.15s ease",
                        boxSizing: "border-box",
                    }}
                    onFocus={(e) => {
                        e.currentTarget.style.borderColor = "var(--color-accent)";
                        e.currentTarget.style.boxShadow = "0 0 0 3px var(--color-accent-soft)";
                    }}
                    onBlur={(e) => {
                        e.currentTarget.style.borderColor = "var(--color-border)";
                        e.currentTarget.style.boxShadow = "none";
                    }}
                />
            </div>

            {/* Error Banner */}
            <AnimatePresence>
                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -10, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: "auto" }}
                        exit={{ opacity: 0, y: -10, height: 0 }}
                        transition={{ duration: 0.2, ease: [0, 0, 0.2, 1] }}
                        style={{
                            padding: "var(--space-3, 12px)",
                            borderRadius: "var(--radius-md, 6px)",
                            fontSize: 13,
                            display: "flex",
                            alignItems: "flex-start",
                            gap: 8,
                            background: "var(--color-error-soft)",
                            color: "var(--color-error)",
                            border: "1px solid var(--color-error)",
                            borderLeftWidth: 3,
                            overflow: "hidden",
                        }}
                    >
                        <AlertCircle size={14} style={{ marginTop: 2, flexShrink: 0 }} />
                        <span style={{ wordBreak: "break-word" }}>{error}</span>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Loading Skeleton */}
            {executing && !error && (
                <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    style={{ display: "flex", flexDirection: "column", gap: 8 }}
                >
                    {[...Array(5)].map((_, i) => (
                        <motion.div
                            key={i}
                            variants={staggerItem}
                            className="skeleton"
                            style={{ height: 28, borderRadius: "var(--radius-md, 6px)" }}
                        />
                    ))}
                </motion.div>
            )}

            {/* Results Table */}
            {results && (
                <motion.div
                    className="fade-in"
                    style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minHeight: 0 }}
                >
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            marginBottom: 8,
                        }}
                    >
                        <span
                            style={{
                                fontSize: 12,
                                color: "var(--color-text-muted)",
                            }}
                        >
                            Query took {results.execution_time_ms}ms • {results.row_count} row{results.row_count !== 1 ? "s" : ""}
                            {filterText && ` • ${displayRows.length} shown`}
                        </span>
                        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                            <div style={{ position: "relative" }}>
                                <Search size={12} style={{ position: "absolute", left: 8, top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)" }} />
                                <input
                                    className="input-field"
                                    value={filterText}
                                    onChange={(e) => setFilterText(e.target.value)}
                                    placeholder="Filter..."
                                    style={{ width: 150, fontSize: 11, padding: "4px 8px 4px 26px", height: 28 }}
                                />
                            </div>
                            <button className="btn-secondary" onClick={handleExportCsv} style={{ fontSize: 11, padding: "4px 10px" }}>
                                <Download size={12} /> CSV
                            </button>
                        </div>
                    </div>

                    <div
                        style={{
                            flex: 1,
                            overflow: "auto",
                            borderRadius: 10,
                            border: "1px solid var(--color-border)",
                        }}
                    >
                        <motion.table
                            className="results-table"
                            variants={staggerContainer}
                            initial="hidden"
                            animate="visible"
                        >
                            <thead>
                                <tr>
                                    {results.columns.map((col, i) => (
                                        <th
                                            key={i}
                                            onClick={() => handleSort(i)}
                                            style={{
                                                cursor: "pointer",
                                                userSelect: "none",
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                                                {col}
                                                {sortCol === i ? (
                                                    sortDir === "asc" ? <ChevronUp size={12} /> : <ChevronDown size={12} />
                                                ) : (
                                                    <ArrowUpDown size={10} style={{ opacity: 0.3 }} />
                                                )}
                                            </span>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {displayRows.map((row, ri) => (
                                    <motion.tr
                                        key={ri}
                                        variants={staggerItem}
                                        style={{
                                            borderBottom: "1px solid var(--color-border-subtle)",
                                        }}
                                    >
                                        {row.map((val, ci) => (
                                            <td
                                                key={ci}
                                                style={{
                                                    color: val === null ? "var(--color-text-muted)" : "var(--color-text-primary)",
                                                    fontStyle: val === null ? "italic" : "normal",
                                                }}
                                            >
                                                {val === null ? "NULL" : String(val)}
                                            </td>
                                        ))}
                                    </motion.tr>
                                ))}
                            </tbody>
                        </motion.table>
                    </div>
                </motion.div>
            )}

            {/* Empty state */}
            {!results && !executing && !error && (
                <div
                    style={{
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "var(--color-text-muted)",
                        gap: 8,
                    }}
                >
                    {!activeDbId ? (
                        <>
                            <AlertCircle size={32} style={{ opacity: 0.3 }} />
                            <span style={{ fontSize: 13 }}>Select a database to get started</span>
                            <span style={{ fontSize: 11 }}>Choose a connection from the sidebar</span>
                        </>
                    ) : !isConnected ? (
                        <>
                            <AlertCircle size={32} style={{ opacity: 0.3 }} />
                            <span style={{ fontSize: 13 }}>Connect to a database to get started</span>
                            <span style={{ fontSize: 11 }}>Open Settings to configure your connection</span>
                        </>
                    ) : (
                        <>
                            <Database size={32} style={{ opacity: 0.3 }} />
                            <span style={{ fontSize: 13 }}>Run a query to see results</span>
                            <span style={{ fontSize: 11 }}>Use Magic Chat to generate SQL or write directly</span>
                        </>
                    )}
                </div>
            )}
        </div>
    );
});

QueryWorkspace.displayName = "QueryWorkspace";