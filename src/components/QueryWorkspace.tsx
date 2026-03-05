import React, { useState, useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";
import {
    Play,
    Copy,
    Download,
    Loader2,
    Search,
    ChevronUp,
    ChevronDown,
    ArrowUpDown,
    CheckCircle,
    AlertCircle,
    FileCode2,
} from "lucide-react";

interface QueryResult {
    columns: string[];
    rows: (string | number | boolean | null)[][];
    row_count: number;
    execution_time_ms: number;
}

interface QueryWorkspaceProps {
    isConnected: boolean;
    isConfigured: boolean;
    sql: string;
    onSqlChange: (sql: string) => void;
}

export const QueryWorkspace: React.FC<QueryWorkspaceProps> = ({
    isConnected,
    sql,
    onSqlChange,
}) => {
    const [results, setResults] = useState<QueryResult | null>(null);
    const [executing, setExecuting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const [sortCol, setSortCol] = useState<number | null>(null);
    const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
    const [filterText, setFilterText] = useState("");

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
                    className="input-field"
                    value={sql}
                    onChange={(e) => onSqlChange(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={"Write SQL here or use Magic Chat to generate queries...\nCtrl+Enter to execute"}
                    style={{
                        minHeight: 120,
                        maxHeight: 250,
                        resize: "vertical",
                        lineHeight: 1.7,
                        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                        fontSize: 12.5,
                    }}
                />
                <button
                    className="btn-primary"
                    onClick={handleExecute}
                    disabled={executing || !sql.trim() || !isConnected}
                    style={{
                        position: "absolute",
                        right: 8,
                        bottom: 8,
                    }}
                >
                    {executing ? (
                        <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />
                    ) : (
                        <Play size={14} />
                    )}
                    Execute
                </button>
            </div>

            {/* Error */}
            {error && (
                <div
                    className="fade-in"
                    style={{
                        padding: "10px 14px",
                        borderRadius: 8,
                        fontSize: 13,
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 8,
                        background: "var(--color-error-soft)",
                        color: "var(--color-error)",
                        border: "1px solid var(--color-error)33",
                    }}
                >
                    <AlertCircle size={14} style={{ marginTop: 2, flexShrink: 0 }} />
                    <span style={{ wordBreak: "break-word" }}>{error}</span>
                </div>
            )}

            {/* Loading */}
            {executing && !error && (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <div className="skeleton" style={{ height: 12, width: "80%" }} />
                    <div className="skeleton" style={{ height: 12, width: "65%" }} />
                    <div className="skeleton" style={{ height: 12, width: "90%" }} />
                </div>
            )}

            {/* Results Table */}
            {results && (
                <div className="fade-in" style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minHeight: 0 }}>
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
                        <table
                            style={{
                                width: "100%",
                                borderCollapse: "collapse",
                                fontSize: 12.5,
                            }}
                        >
                            <thead>
                                <tr>
                                    {results.columns.map((col, i) => (
                                        <th
                                            key={i}
                                            onClick={() => handleSort(i)}
                                            style={{
                                                padding: "8px 12px",
                                                textAlign: "left",
                                                fontWeight: 600,
                                                fontSize: 11,
                                                textTransform: "uppercase",
                                                letterSpacing: "0.05em",
                                                color: "var(--color-text-secondary)",
                                                background: "var(--color-bg-tertiary)",
                                                borderBottom: "1px solid var(--color-border)",
                                                cursor: "pointer",
                                                userSelect: "none",
                                                position: "sticky",
                                                top: 0,
                                                zIndex: 1,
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
                                    <tr
                                        key={ri}
                                        style={{
                                            borderBottom: "1px solid var(--color-border-subtle)",
                                        }}
                                        onMouseEnter={(e) => {
                                            (e.currentTarget as HTMLElement).style.background = "var(--color-bg-hover)";
                                        }}
                                        onMouseLeave={(e) => {
                                            (e.currentTarget as HTMLElement).style.background = "transparent";
                                        }}
                                    >
                                        {row.map((val, ci) => (
                                            <td
                                                key={ci}
                                                style={{
                                                    padding: "6px 12px",
                                                    whiteSpace: "nowrap",
                                                    maxWidth: 300,
                                                    overflow: "hidden",
                                                    textOverflow: "ellipsis",
                                                    color: val === null ? "var(--color-text-muted)" : "var(--color-text-primary)",
                                                    fontStyle: val === null ? "italic" : "normal",
                                                }}
                                            >
                                                {val === null ? "NULL" : String(val)}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Empty state */}
            {!results && !executing && !error && !sql && (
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
                    {!isConnected ? (
                        <>
                            <AlertCircle size={32} style={{ opacity: 0.3 }} />
                            <span style={{ fontSize: 13 }}>Connect to a database to get started</span>
                            <span style={{ fontSize: 11 }}>Open Settings to configure your connection</span>
                        </>
                    ) : (
                        <>
                            <Search size={32} style={{ opacity: 0.3 }} />
                            <span style={{ fontSize: 13 }}>Use Magic Chat to generate SQL queries</span>
                            <span style={{ fontSize: 11 }}>Or write SQL directly and press Ctrl+Enter to execute</span>
                        </>
                    )}
                </div>
            )}
        </div>
    );
};
