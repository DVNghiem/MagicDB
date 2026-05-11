import React, { useState, useEffect } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import {
    Settings,
    Sparkles,
    Minus,
    Square,
    Maximize2,
    X,
    ChevronDown,
    PlusCircle,
    Download,
    Upload,
    Eye,
    ZoomIn,
    ZoomOut,
    Minimize2,
    BookOpen,
    Keyboard,
    Check,
} from "lucide-react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
export interface TopBarProps {
    onSettingsClick: () => void;
    sidebarVisible: boolean;
    onToggleSidebar: () => void;
    onNewConnection: () => void;
    onImport: () => void;
    onExport: () => void;
    onZoomIn: () => void;
    onZoomOut: () => void;
    onResetZoom: () => void;
    onDocumentation: () => void;
    onKeyboardShortcuts: () => void;
    onAbout: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
    onSettingsClick,
    sidebarVisible,
    onToggleSidebar,
    onNewConnection,
    onImport,
    onExport,
    onZoomIn,
    onZoomOut,
    onResetZoom,
    onDocumentation,
    onKeyboardShortcuts,
    onAbout,
}) => {
    const appWindow = getCurrentWindow();
    const [isMaximized, setIsMaximized] = useState(false);

    useEffect(() => {
        let unlistenFn: (() => void) | undefined;

        const setupListener = async () => {
            const unlisten = await appWindow.onResized(() => {
                appWindow.isMaximized().then(setIsMaximized);
            });
            // Check initial state
            appWindow.isMaximized().then(setIsMaximized);
            unlistenFn = unlisten;
        };

        setupListener();

        return () => {
            if (unlistenFn) {
                unlistenFn();
            }
        };
    }, [appWindow]);

    const handleMinimize = () => appWindow.minimize();
    const handleMaximize = () => appWindow.toggleMaximize();
    const handleClose = () => appWindow.close();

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

            {/* Center-Left: Header Menus (File, View, Help) */}
            <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                {/* File Menu */}
                <DropdownMenu.Root>
                    <DropdownMenu.Trigger asChild>
                        <button className="header-menu-trigger">
                            File
                            <ChevronDown className="header-menu-trigger-icon" size={12} />
                        </button>
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Portal>
                        <DropdownMenu.Content className="header-menu-content" sideOffset={4}>
                            <DropdownMenu.Item className="header-menu-item" onSelect={onNewConnection}>
                                <PlusCircle className="header-menu-item-icon" size={14} />
                                <span className="header-menu-item-label">New Connection</span>
                                <span className="header-menu-item-shortcut">Ctrl+Shift+N</span>
                            </DropdownMenu.Item>
                            <DropdownMenu.Item className="header-menu-item" onSelect={onImport}>
                                <Download className="header-menu-item-icon" size={14} />
                                <span className="header-menu-item-label">Import</span>
                                <span className="header-menu-item-shortcut">Ctrl+I</span>
                            </DropdownMenu.Item>
                            <DropdownMenu.Item className="header-menu-item" onSelect={onExport}>
                                <Upload className="header-menu-item-icon" size={14} />
                                <span className="header-menu-item-label">Export</span>
                                <span className="header-menu-item-shortcut">Ctrl+S</span>
                            </DropdownMenu.Item>
                            <DropdownMenu.Separator className="header-menu-separator" />
                            <DropdownMenu.Item className="header-menu-item" onSelect={onSettingsClick}>
                                <Settings className="header-menu-item-icon" size={14} />
                                <span className="header-menu-item-label">Settings</span>
                            </DropdownMenu.Item>
                            <DropdownMenu.Separator className="header-menu-separator" />
                            <DropdownMenu.Item
                                className="header-menu-item header-menu-item-destructive"
                                onSelect={() => appWindow.close()}
                            >
                                <X className="header-menu-item-icon" size={14} />
                                <span className="header-menu-item-label">Exit</span>
                            </DropdownMenu.Item>
                        </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                </DropdownMenu.Root>

                {/* View Menu */}
                <DropdownMenu.Root>
                    <DropdownMenu.Trigger asChild>
                        <button className="header-menu-trigger">
                            View
                            <ChevronDown className="header-menu-trigger-icon" size={12} />
                        </button>
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Portal>
                        <DropdownMenu.Content className="header-menu-content" sideOffset={4}>
                            <DropdownMenu.CheckboxItem
                                className="header-menu-item"
                                checked={sidebarVisible}
                                onSelect={onToggleSidebar}
                            >
                                <Eye className="header-menu-item-icon" size={14} />
                                <span className="header-menu-item-label">Toggle Sidebar</span>
                                <span className="header-menu-item-shortcut">Ctrl+B</span>
                                {sidebarVisible && (
                                    <Check className="header-menu-item-check" size={14} />
                                )}
                            </DropdownMenu.CheckboxItem>
                            <DropdownMenu.Separator className="header-menu-separator" />
                            <DropdownMenu.Item className="header-menu-item" onSelect={onZoomIn}>
                                <ZoomIn className="header-menu-item-icon" size={14} />
                                <span className="header-menu-item-label">Zoom In</span>
                                <span className="header-menu-item-shortcut">Ctrl+=</span>
                            </DropdownMenu.Item>
                            <DropdownMenu.Item className="header-menu-item" onSelect={onZoomOut}>
                                <ZoomOut className="header-menu-item-icon" size={14} />
                                <span className="header-menu-item-label">Zoom Out</span>
                                <span className="header-menu-item-shortcut">Ctrl+-</span>
                            </DropdownMenu.Item>
                            <DropdownMenu.Item className="header-menu-item" onSelect={onResetZoom}>
                                <Minimize2 className="header-menu-item-icon" size={14} />
                                <span className="header-menu-item-label">Reset Zoom</span>
                                <span className="header-menu-item-shortcut">Ctrl+0</span>
                            </DropdownMenu.Item>
                        </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                </DropdownMenu.Root>

                {/* Help Menu */}
                <DropdownMenu.Root>
                    <DropdownMenu.Trigger asChild>
                        <button className="header-menu-trigger">
                            Help
                            <ChevronDown className="header-menu-trigger-icon" size={12} />
                        </button>
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Portal>
                        <DropdownMenu.Content className="header-menu-content" sideOffset={4}>
                            <DropdownMenu.Item className="header-menu-item" onSelect={onDocumentation}>
                                <BookOpen className="header-menu-item-icon" size={14} />
                                <span className="header-menu-item-label">Documentation</span>
                            </DropdownMenu.Item>
                            <DropdownMenu.Item className="header-menu-item" onSelect={onKeyboardShortcuts}>
                                <Keyboard className="header-menu-item-icon" size={14} />
                                <span className="header-menu-item-label">Keyboard Shortcuts</span>
                                <span className="header-menu-item-shortcut">Ctrl+/</span>
                            </DropdownMenu.Item>
                            <DropdownMenu.Separator className="header-menu-separator" />
                            <DropdownMenu.Item className="header-menu-item" onSelect={onAbout}>
                                <Sparkles className="header-menu-item-icon" size={14} />
                                <span className="header-menu-item-label">About MagicDB</span>
                            </DropdownMenu.Item>
                        </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                </DropdownMenu.Root>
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
