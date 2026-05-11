import { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import { invoke } from "@tauri-apps/api/core";
import { open, save } from "@tauri-apps/plugin-dialog";
import { readTextFile, writeTextFile } from "@tauri-apps/plugin-fs";
import { load } from "@tauri-apps/plugin-store";
import { Panel, Group, Separator } from "react-resizable-panels";
import { TopBar } from "./components/TopBar";
import { Sidebar, Connection } from "./components/Sidebar";
import { QueryWorkspace, QueryWorkspaceHandle } from "./components/QueryWorkspace";
import { Toolbar } from "./components/Toolbar";
import { MagicChat } from "./components/MagicChat";
import { SettingsScreen } from "./components/SettingsScreen";
import { WelcomeModal } from "./components/WelcomeModal";
import { pageTransition, springs } from "./animations";
import { Toaster, toast } from "sonner";
import "./index.css";

interface TableSchema {
  table_name: string;
  columns: { column_name: string; data_type: string; is_nullable: boolean }[];
}

function App() {
  const [showWelcome, setShowWelcome] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isConfigured, setIsConfigured] = useState(false);
  const [_dbName, setDbName] = useState<string | null>(null);
  const [_modelName, setModelName] = useState<string | null>(null);
  const [_schema, setSchema] = useState<TableSchema[]>([]);
  const [sharedSql, setSharedSql] = useState("");

  // New state for Phase 2 layout
  const [showSidebar, setShowSidebar] = useState(true);
  const [activeDbId, setActiveDbId] = useState<string | null>(null);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [connectionName, setConnectionName] = useState<string | null>(null);
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  // Refs for imperative handle access
  const queryWorkspaceRef = useRef<QueryWorkspaceHandle>(null);
  // toolbarRef removed — Toolbar does not expose an imperative handle yet

  // Clear any cached layout so defaultLayout (50/50) is always used
  useEffect(() => {
    // Remove all known key patterns the library may have persisted
    Object.keys(localStorage)
      .filter((k) => k.includes("workspace-split"))
      .forEach((k) => localStorage.removeItem(k));
  }, []);

  // Enforce 50/50 split — the library sometimes computes wrong flex values
  // (e.g. flex:4.651) due to ResizeObserver measuring overflow content.
  // Use EXPLICIT flex-grow/flex-shrink/flex-basis (not shorthand) to override
  // the library's inline flexGrow.
  useEffect(() => {
    const forceLayout = () => {
      const queryEditor = document.getElementById("query-editor");
      const magicChat = document.getElementById("magic-chat");
      if (!queryEditor || !magicChat) return;
      queryEditor.style.flexGrow = "1";
      queryEditor.style.flexShrink = "1";
      queryEditor.style.flexBasis = "0%";
      queryEditor.style.maxWidth = "50%";
      queryEditor.style.minWidth = "0";
      queryEditor.style.overflow = "hidden";
      magicChat.style.flexGrow = "1";
      magicChat.style.flexShrink = "1";
      magicChat.style.flexBasis = "0%";
      magicChat.style.maxWidth = "50%";
      magicChat.style.minWidth = "0";
      magicChat.style.overflow = "hidden";
    };
    forceLayout();
    const raf = requestAnimationFrame(forceLayout);
    const timer = setTimeout(forceLayout, 100);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, []);



  // Load connections from store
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
      }
    })();
  }, []);

  // Handle DB selection from sidebar — connect to the selected database
  const handleDbSelect = useCallback(
    async (id: string) => {
      if (!id) {
        setActiveDbId(null);
        setConnectionName(null);
        setConnectingId(null);
        setConnectionError(null);
        // Don't disconnect — keep previous schema visible until new connection succeeds
        return;
      }

      const conn = connections.find((c) => c.id === id);
      if (!conn) return;

      setConnectingId(id);
      setConnectionError(null);
      setActiveDbId(id);
      setConnectionName(conn.name);

      try {
        const schema = await invoke<TableSchema[]>("connect_database", {
          dbType: conn.dbType,
          connectionString: conn.connectionString,
        });
        setIsConnected(true);
        setSchema(schema);
        setConnectingId(null);
      } catch (e) {
        const msg = String(e);
        toast.error(`Failed to connect to "${conn.name}": ${msg}`);
        setConnectionError(msg);
        setConnectingId(null);
        // Keep previous connection active — do not clear activeDbId here
        // so the sidebar still shows which DB was attempted
      }
    },
    [connections]
  );

  // When connections load, try to restore last connected DB
  useEffect(() => {
    if (connections.length === 0) return;
    (async () => {
      try {
        const store = await load("settings.json", { autoSave: false, defaults: {} });
        const lastId = await store.get<string>("lastConnectedDbId");
        if (lastId && connections.some((c) => c.id === lastId)) {
          // Defer to let connections state settle
          setTimeout(() => handleDbSelect(lastId), 0);
        }
      } catch {
        // ignore
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connections]);

  // Persist last connected DB id
  useEffect(() => {
    if (!activeDbId) return;
    (async () => {
      try {
        const store = await load("settings.json", { autoSave: false, defaults: {} });
        await store.set("lastConnectedDbId", activeDbId);
        await store.save();
      } catch {
        // ignore
      }
    })();
  }, [activeDbId]);

  const handleImport = useCallback(async () => {
    try {
      const filePath = await open({
        multiple: false,
        filters: [
          { name: "SQL Files", extensions: ["sql"] },
          { name: "CSV Files", extensions: ["csv"] },
        ],
      });
      if (!filePath) return; // user cancelled

      const fileName = filePath.split(/[\\/]/).pop() ?? "file";
      const content = await readTextFile(filePath);
      const ext = fileName.split(".").pop()?.toLowerCase();

      if (ext === "sql") {
        setSharedSql(content);
        toast.success(`Imported ${fileName}`);
      } else if (ext === "csv") {
        toast.info("CSV file selected — CSV import parses content into a query", {
          description: fileName,
        });
      }
    } catch {
      // user cancelled or read error — silently ignore
    }
  }, []);

  const handleExport = useCallback(async () => {
    if (!sharedSql.trim()) {
      toast.error("No query to export");
      return;
    }
    try {
      const filePath = await save({
        defaultPath: "export.sql",
        filters: [{ name: "SQL Files", extensions: ["sql"] }],
      });
      if (!filePath) return; // user cancelled

      await writeTextFile(filePath, sharedSql);
      toast.success("Query exported", { description: filePath });
    } catch (err) {
      toast.error(`Export failed: ${err}`);
    }
  }, [sharedSql]);

  const handleZoomIn = useCallback(() => {
    // TODO: wired in Task 2.2
  }, []);

  const handleZoomOut = useCallback(() => {
    // TODO: wired in Task 2.2
  }, []);

  const handleResetZoom = useCallback(() => {
    // TODO: wired in Task 2.2
  }, []);

  const handleDocumentation = useCallback(() => {
    // TODO: wired in Task 2.2
  }, []);

  const handleKeyboardShortcuts = useCallback(() => {
    // TODO: wired in Task 2.2
  }, []);

  const handleAbout = useCallback(() => {
    // TODO: wired in Task 2.2
  }, []);

  const handleNewConnection = useCallback(() => {
    // TODO: Open new connection modal (Task 2.2)
  }, []);

  // Check if this is first launch
  useEffect(() => {
    const hasVisited = localStorage.getItem("magicdb_visited");
    if (hasVisited) {
      setShowWelcome(false);
    }
  }, []);

  // Load saved settings on startup
  useEffect(() => {
    (async () => {
      try {
        const store = await load("settings.json", { autoSave: false, defaults: {} });
        const savedProvider = await store.get<string>("provider");
        const savedModel = await store.get<string>("model");
        const savedApiKey = await store.get<string>("apiKey");
        const savedDbType = await store.get<string>("dbType");
        const savedConnStr = await store.get<string>("connectionString");

        if (savedProvider && savedModel && savedApiKey) {
          await invoke("save_llm_config", {
            provider: savedProvider,
            model: savedModel,
            apiKey: savedApiKey,
          });
          setIsConfigured(true);
          setModelName(savedModel);
        }

        if (savedDbType && savedConnStr) {
          try {
            const schema = await invoke<TableSchema[]>("connect_database", {
              dbType: savedDbType,
              connectionString: savedConnStr,
            });
            setIsConnected(true);
            setSchema(schema);
            setDbName(`${schema.length} tables`);
          } catch {
            // Connection failed silently, user can reconnect in settings
          }
        }
      } catch {
        // No saved settings yet
      }
    })();
  }, []);

  const handleGetStarted = useCallback(() => {
    setShowWelcome(false);
    setShowSettings(true);
    localStorage.setItem("magicdb_visited", "true");
  }, []);

  const handleConnected = useCallback((schema: TableSchema[]) => {
    setIsConnected(true);
    setSchema(schema);
    // Extract DB name from connection
    setDbName(`${schema.length} tables`);
  }, []);

  const handleConfigSaved = useCallback(() => {
    setIsConfigured(true);
    // Could read from saved config, but for now we set after save
    setModelName("AI Ready");
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMod = e.ctrlKey || e.metaKey;

      // Helper: check if focus is in an input field (excluding query editor textarea)
      const target = e.target as HTMLElement;
      const isInInput =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;

      // Helper: check if focus is specifically in the query editor textarea
      const isInQueryEditor =
        target.tagName === "TEXTAREA" &&
        target.closest("[class*='query']") !== null;

      // Ctrl+K / Cmd+K: Focus query input
      if (isMod && e.key === "k") {
        e.preventDefault();
        const textarea = document.querySelector("textarea");
        if (textarea) {
          textarea.focus();
          textarea.select();
        }
        return;
      }

      // Escape: Close settings
      if (e.key === "Escape" && showSettings) {
        setShowSettings(false);
        return;
      }

      // Skip other shortcuts if focus is in an input (except query editor shortcuts)
      if (isInInput && !isInQueryEditor) {
        return;
      }

      // Ctrl/Cmd+N: New Query — clear query + focus editor
      if (isMod && e.key === "n") {
        e.preventDefault();
        setSharedSql("");
        queryWorkspaceRef.current?.focusEditor();
        toast.success("New query created");
        return;
      }

      // Ctrl/Cmd+Enter: Execute query (if query exists)
      if (isMod && e.key === "Enter") {
        e.preventDefault();
        if (sharedSql.trim()) {
          queryWorkspaceRef.current?.execute();
        }
        return;
      }

      // Ctrl/Cmd+B: Toggle sidebar
      if (isMod && e.key === "b") {
        e.preventDefault();
        setShowSidebar((v) => !v);
        toast.info("Sidebar toggled", { duration: 1000 });
        return;
      }

      // Ctrl/Cmd+,: Open Settings
      if (isMod && e.key === ",") {
        e.preventDefault();
        setShowSettings(true);
        return;
      }

      // Ctrl/Cmd+S: Save/Export (same as File → Export)
      if (isMod && e.key === "s") {
        e.preventDefault();
        handleExport();
        return;
      }

      // Ctrl/Cmd+I: Import (same as File → Import)
      if (isMod && e.key === "i") {
        e.preventDefault();
        handleImport();
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showSettings, sharedSql, handleExport, handleImport]);

  return (
    <div
      style={{
        height: "100vh",
        width: "100vw",
        display: "flex",
        flexDirection: "column",
        background: "var(--color-bg-primary)",
        overflow: "hidden",
      }}
    >
{/* Top Bar */}
      <TopBar
        onSettingsClick={() => setShowSettings(true)}
        sidebarVisible={showSidebar}
        onToggleSidebar={() => setShowSidebar((v) => !v)}
        onNewConnection={handleNewConnection}
        onImport={handleImport}
        onExport={handleExport}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onResetZoom={handleResetZoom}
        onDocumentation={handleDocumentation}
        onKeyboardShortcuts={handleKeyboardShortcuts}
        onAbout={handleAbout}
      />

      {/* Main Content: Sidebar + Resizable panels */}
      <motion.div
        style={{ flex: 1, overflow: "hidden", display: "flex" }}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={pageTransition}
      >
        <Group id="sidebar-layout" orientation="horizontal" style={{ flex: 1, overflow: "hidden" }}>
          {/* Sidebar — animated width 240px ↔ 0 */}
          {showSidebar && (
            <>
              <motion.div
                animate={{ width: 240 }}
                transition={springs.layoutSpring}
                style={{ overflow: "hidden", flexShrink: 0, height: "100%" }}
              >
                <Sidebar
                  showSidebar={showSidebar}
                  activeDbId={activeDbId}
                  onDbSelect={handleDbSelect}
                  connectingId={connectingId}
                  connectionError={connectionError}
                  onRetryConnect={handleDbSelect}
                />
              </motion.div>
              <Separator
                style={{
                  width: 3,
                  background: "var(--color-border)",
                  cursor: "col-resize",
                  transition: "background 0.15s ease",
                  flexShrink: 0,
                }}
                data-separator
              />
            </>
          )}

          {/* Right content area: Toolbar + QueryWorkspace + MagicChat */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              minWidth: 0,
            }}
          >
            {/* Toolbar zone */}
            <Toolbar
              onNewQuery={() => {
                setSharedSql("");
                queryWorkspaceRef.current?.focusEditor();
                toast.success("New query created");
              }}
              onExecute={() => {
                queryWorkspaceRef.current?.execute();
              }}
              onImport={handleImport}
              onExport={handleExport}
              hasQuery={sharedSql.trim().length > 0}
            />

            {/* Horizontal split: QueryWorkspace | MagicChat */}
            <div style={{ flex: 1, overflow: "hidden" }}>
              <Group
                id="workspace-split"
                orientation="horizontal"
                style={{ height: "100%" }}
                defaultLayout={{ "query-editor": 50, "magic-chat": 50 }}
              >
                {/* Left: SQL Editor & Results (50%) */}
                <Panel
                  id="query-editor"
                  defaultSize={50}
                  minSize={40}
                  maxSize={85}
                  style={{ height: "100%" }}
                >
                  <QueryWorkspace
                    ref={queryWorkspaceRef}
                    isConnected={isConnected}
                    isConfigured={isConfigured}
                    activeDbId={activeDbId}
                    connectionName={connectionName}
                    sql={sharedSql}
                    onSqlChange={setSharedSql}
                  />
                </Panel>

                {/* Vertical Resize Handle */}
                <Separator
                  style={{
                    width: 3,
                    background: "var(--color-border)",
                    cursor: "col-resize",
                    transition: "background 0.15s ease",
                  }}
                  data-separator
                />

                {/* Right: Magic Chat (50%) */}
                <Panel
                  id="magic-chat"
                  defaultSize={50}
                  minSize={15}
                  maxSize={60}
                  style={{ height: "100%" }}
                >
                  <MagicChat
                    isConnected={isConnected}
                    isConfigured={isConfigured}
                    activeDbId={activeDbId}
                    connectionName={connectionName}
                    onSqlGenerated={setSharedSql}
                  />
                </Panel>
              </Group>
            </div>
          </div>
        </Group>
      </motion.div>

      {/* Settings Modal */}
      <SettingsScreen
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        onConnected={handleConnected}
        onConfigSaved={handleConfigSaved}
      />

      {/* Welcome Modal */}
      <WelcomeModal isOpen={showWelcome} onGetStarted={handleGetStarted} />

      {/* Toast Notifications */}
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "var(--color-bg-secondary)",
            backdropFilter: "blur(8px)",
            border: "1px solid var(--color-border)",
            color: "var(--color-text-primary)",
            borderRadius: "var(--radius-lg)",
          },
        }}
        closeButton
      />
    </div>
  );
}

export default App;
