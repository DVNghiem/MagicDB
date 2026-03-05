import React from "react";
import { Settings, Database, Zap, Sparkles } from "lucide-react";

interface TopBarProps {
    dbName: string | null;
    modelName: string | null;
    isConnected: boolean;
    onSettingsClick: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
    dbName,
    modelName,
    isConnected,
    onSettingsClick,
}) => {
    return (
        <div
            style={{
                height: 52,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 20px",
                borderBottom: "1px solid var(--color-border)",
                background: "var(--color-bg-secondary)",
                flexShrink: 0,
                userSelect: "none",
                WebkitAppRegion: "drag",
            } as React.CSSProperties}
        >
            {/* Left: App Name */}
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div
                    style={{
                        width: 28,
                        height: 28,
                        borderRadius: 8,
                        background: "linear-gradient(135deg, var(--color-accent), #6344e0)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    <Sparkles size={15} color="white" />
                </div>
                <span style={{ fontSize: 15, fontWeight: 700, letterSpacing: "-0.02em" }}>
                    MagicDB
                </span>
            </div>

            {/* Center: Status Badges */}
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    WebkitAppRegion: "no-drag",
                } as React.CSSProperties}
            >
                {isConnected && dbName && (
                    <span className="badge badge-success">
                        <Database size={11} />
                        {dbName}
                    </span>
                )}
                {!isConnected && (
                    <span className="badge badge-error">
                        <Database size={11} />
                        No connection
                    </span>
                )}
                {modelName && (
                    <span className="badge badge-accent">
                        <Zap size={11} />
                        {modelName}
                    </span>
                )}
            </div>

            {/* Right: Settings */}
            <div style={{ WebkitAppRegion: "no-drag" } as React.CSSProperties}>
                <button className="btn-ghost" onClick={onSettingsClick} title="Settings">
                    <Settings size={16} />
                </button>
            </div>
        </div>
    );
};
