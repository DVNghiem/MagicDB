import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { invoke } from "@tauri-apps/api/core";
import { load } from "@tauri-apps/plugin-store";
import { Panel, Group, Separator } from "react-resizable-panels";
import { TopBar, TabId } from "./components/TopBar";
import { QueryWorkspace } from "./components/QueryWorkspace";
import { MagicChat } from "./components/MagicChat";
import { SettingsScreen } from "./components/SettingsScreen";
import { WelcomeModal } from "./components/WelcomeModal";
import { pageTransition } from "./animations";
import { Toaster } from "sonner";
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
  const [activeTab, setActiveTab] = useState<TabId>("query");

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
      // Ctrl+K / Cmd+K: Focus query input
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        const textarea = document.querySelector("textarea");
        if (textarea) {
          textarea.focus();
          textarea.select();
        }
      }
      // Escape: Close settings
      if (e.key === "Escape" && showSettings) {
        setShowSettings(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showSettings]);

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
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onSettingsClick={() => setShowSettings(true)}
      />

      {/* Main Content: Resizable Split */}
      <motion.div
        style={{ flex: 1, overflow: "hidden" }}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={pageTransition}
      >
        <Group orientation="horizontal">
          {/* Left Panel: SQL Editor & Results (60%) */}
          <Panel defaultSize={60} minSize={35}>
            <QueryWorkspace
              isConnected={isConnected}
              isConfigured={isConfigured}
              sql={sharedSql}
              onSqlChange={setSharedSql}
            />
          </Panel>

          {/* Resize Handle */}
          <Separator
            style={{
              width: 3,
              background: "var(--color-border)",
              cursor: "col-resize",
              transition: "background 0.15s ease",
            }}
          />

          {/* Right Panel: Magic Chat (40%) */}
          <Panel defaultSize={40} minSize={25}>
            <MagicChat
              isConnected={isConnected}
              isConfigured={isConfigured}
              onSqlGenerated={setSharedSql}
            />
          </Panel>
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
