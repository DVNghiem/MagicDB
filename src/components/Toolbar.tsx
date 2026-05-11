import React from "react";
import { motion } from "framer-motion";
import { Download, Upload, FilePlus, Play } from "lucide-react";
import * as Tooltip from "@radix-ui/react-tooltip";

export interface ToolbarProps {
    onNewQuery: () => void;
    onExecute: () => void;
    onImport: () => void;
    onExport: () => void;
    hasQuery: boolean;
}

const isMac =
    typeof navigator !== "undefined" &&
    /Mac|iPod|iPhone|iPad/.test(navigator.platform);
const newQueryShortcut = isMac ? "⌘N" : "Ctrl+N";
const executeShortcut = isMac ? "⌘↵" : "Ctrl+Enter";

interface ShortcutBadgeProps {
    children: React.ReactNode;
    visible: boolean;
}

const ShortcutBadge: React.FC<ShortcutBadgeProps> = ({ children, visible }) => {
    if (!visible) return null;
    return (
        <span
            style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                height: 16,
                minWidth: 24,
                padding: "0 4px",
                background: "var(--color-bg-tertiary)",
                borderRadius: 4,
                fontSize: 10,
                fontFamily: "var(--font-mono, 'JetBrains Mono', monospace)",
                color: "var(--color-text-muted)",
                fontWeight: 500,
                letterSpacing: 0,
            }}
        >
            {children}
        </span>
    );
};

interface ToolbarButtonProps {
    onClick: () => void;
    disabled?: boolean;
    variant: "ghost" | "primary";
    icon: React.ReactNode;
    label: string;
    shortcut?: React.ReactNode;
    shortcutVisible?: boolean;
    title: string;
}

const ToolbarButton: React.FC<ToolbarButtonProps> = ({
    onClick,
    disabled = false,
    variant,
    icon,
    label,
    shortcut,
    shortcutVisible = true,
    title,
}) => {
    const isPrimary = variant === "primary";
    const baseClass = isPrimary ? "btn-primary" : "btn-ghost";
    const toolbarBtnClass = isPrimary
        ? "toolbar-btn--primary"
        : "toolbar-btn--ghost";

    return (
        <Tooltip.Provider delayDuration={400}>
            <Tooltip.Root>
                <Tooltip.Trigger asChild>
                    <motion.button
                        className={`${baseClass} ${toolbarBtnClass}`}
                        onClick={onClick}
                        disabled={disabled}
                        whileHover={disabled ? undefined : { scale: 1.02 }}
                        whileTap={disabled ? undefined : { scale: 0.97 }}
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            opacity: disabled ? 0.5 : 1,
                            cursor: disabled ? "not-allowed" : "pointer",
                        }}
                        aria-label={title}
                        aria-disabled={disabled}
                    >
                        <span style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
                            {icon}
                        </span>
                        <span className="toolbar-btn-label">{label}</span>
                        {shortcut && (
                            <ShortcutBadge visible={shortcutVisible && !disabled}>
                                {shortcut}
                            </ShortcutBadge>
                        )}
                    </motion.button>
                </Tooltip.Trigger>
                <Tooltip.Portal>
                    <Tooltip.Content
                        className="tooltip-content"
                        sideOffset={6}
                        style={{
                            background: "var(--color-bg-elevated, #1e1e30)",
                            border: "1px solid var(--color-border)",
                            borderRadius: 6,
                            padding: "6px 10px",
                            fontSize: 12,
                            color: "var(--color-text-primary)",
                            zIndex: 200,
                            boxShadow: "var(--shadow-md)",
                        }}
                    >
                        {title}
                        <Tooltip.Arrow style={{ fill: "var(--color-border)" }} />
                    </Tooltip.Content>
                </Tooltip.Portal>
            </Tooltip.Root>
        </Tooltip.Provider>
    );
};

export const Toolbar: React.FC<ToolbarProps> = ({
    onNewQuery,
    onExecute,
    onImport,
    onExport,
    hasQuery,
}) => {
    return (
        <div className="toolbar" role="toolbar" aria-label="Query actions">
            {/* Group 1: Import / Export */}
            <div className="toolbar-group">
                <ToolbarButton
                    onClick={onImport}
                    variant="ghost"
                    icon={<Download size={16} />}
                    label="Import"
                    shortcut="Ctrl+I"
                    shortcutVisible={false}
                    title="Import SQL file (Ctrl+I)"
                />
                <ToolbarButton
                    onClick={onExport}
                    variant="ghost"
                    icon={<Upload size={16} />}
                    label="Export"
                    shortcut="Ctrl+S"
                    shortcutVisible={false}
                    title="Export results as CSV (Ctrl+S)"
                />
            </div>

            {/* Divider */}
            <div className="toolbar-divider" />

            {/* Group 2: New Query / Execute */}
            <div className="toolbar-group">
                <ToolbarButton
                    onClick={onNewQuery}
                    variant="ghost"
                    icon={<FilePlus size={16} />}
                    label="New Query"
                    shortcut={newQueryShortcut}
                    shortcutVisible={true}
                    title={`Clear editor and start new query (${newQueryShortcut})`}
                />
                <ToolbarButton
                    onClick={onExecute}
                    disabled={!hasQuery}
                    variant="primary"
                    icon={<Play size={16} />}
                    label="Execute"
                    shortcut={executeShortcut}
                    shortcutVisible={hasQuery}
                    title={
                        hasQuery
                            ? `Run query (${executeShortcut})`
                            : "Write a query first to enable execution"
                    }
                />
            </div>
        </div>
    );
};
