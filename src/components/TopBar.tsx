import React, { useState, useEffect } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Settings, Sparkles, Minus, Square, Maximize2, X } from "lucide-react";
import { motion } from "framer-motion";
import { springs } from "../animations";

export type TabId = "query" | "chat";

interface TopBarProps {
    activeTab: TabId;
    onTabChange: (tab: TabId) => void;
    onSettingsClick: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
    activeTab,
    onTabChange,
    onSettingsClick,
}) => {
    const appWindow = getCurrentWindow();
    const [isMaximized, setIsMaximized] = useState(false);

    useEffect(() => {
        const setupListener = async () => {
            const unlisten = await appWindow.onResized(() => {
                appWindow.isMaximized().then(setIsMaximized);
            });
            // Check initial state
            appWindow.isMaximized().then(setIsMaximized);
            return unlisten;
        };
        setupListener().then((unlisten) => {
            return () => {
                unlisten();
            };
        });
    }, [appWindow]);

    const handleMinimize = () => appWindow.minimize();
    const handleMaximize = () => appWindow.toggleMaximize();
    const handleClose = () => appWindow.close();

    const tabs: { id: TabId; label: string }[] = [
        { id: "query", label: "Query" },
        { id: "chat", label: "Chat" },
    ];

    return (
        <div
            data-tauri-drag-region
            style={{
                height: 52,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 20px",
                borderBottom: "1px solid var(--color-border)",
                boxShadow: "0 1px 0 var(--color-border-subtle)",
                background: "var(--color-bg-secondary)",
                flexShrink: 0,
                userSelect: "none",
                overflow: "hidden",
            } as React.CSSProperties}
        >
            {/* Left: App Logo + Title (draggable) */}
            <div
                data-tauri-drag-region
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    flexShrink: 0,
                }}
            >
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
                    <Sparkles size={14} color="white" />
                </div>
                <span
                    data-tauri-drag-region
                    style={{
                        fontSize: "var(--text-md, 15px)",
                        fontWeight: 700,
                        letterSpacing: "-0.02em",
                        color: "var(--color-text-primary)",
                    }}
                >
                    MagicDB
                </span>
            </div>

            {/* Center: Tab Toggle (no drag) */}
            <div className="tab-container" style={{ flexShrink: 0 }}>
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => onTabChange(tab.id)}
                        className={`tab ${activeTab === tab.id ? "tab-active" : ""}`}
                        style={{
                            position: "relative",
                        }}
                    >
                        {tab.label}
                        {activeTab === tab.id && (
                            <motion.div
                                layoutId="activeTabIndicator"
                                transition={springs.tabSlide}
                                style={{
                                    position: "absolute",
                                    bottom: -2,
                                    left: 0,
                                    right: 0,
                                    height: 2,
                                    background: "var(--color-accent)",
                                    borderRadius: "2px 2px 0 0",
                                }}
                            />
                        )}
                    </button>
                ))}
            </div>

            {/* Right: Settings + Window Controls */}
            <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                <button
                    className="btn-ghost"
                    onClick={onSettingsClick}
                    title="Settings"
                    style={{ marginRight: 8 }}
                >
                    <Settings size={16} />
                </button>

                {/* Window Controls */}
                <div style={{ display: "flex", alignItems: "center" }}>
                    <button
                        onClick={handleMinimize}
                        className="window-control"
                        aria-label="Minimize"
                    >
                        <Minus size={14} />
                    </button>
                    <button
                        onClick={handleMaximize}
                        className="window-control"
                        aria-label={isMaximized ? "Restore" : "Maximize"}
                    >
                        {isMaximized ? <Square size={12} /> : <Maximize2 size={12} />}
                    </button>
                    <button
                        onClick={handleClose}
                        className="window-control window-control-close"
                        aria-label="Close"
                    >
                        <X size={14} />
                    </button>
                </div>
            </div>
        </div>
    );
};
