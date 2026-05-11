import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { Sidebar, Connection } from "./Sidebar";

// Mock framer-motion — provide motion.div AND motion.span
vi.mock("framer-motion", async () => {
  const actual = await vi.importActual("framer-motion");
  return {
    ...actual as any,
    motion: {
      ...((actual as any)?.motion ?? {}),
      div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
      span: ({ children, ...props }: any) => <span {...props}>{children}</span>,
    },
    AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
  };
});

// Mock sonner toast
vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

// Mock store — returns pre-loaded connections synchronously via get()
vi.mock("@tauri-apps/plugin-store", () => {
  const MOCK_CONNS: Connection[] = [
    { id: "conn-1", name: "Production DB", dbType: "postgresql", connectionString: "host=prod port=5432", createdAt: 1 },
    { id: "conn-2", name: "Staging DB", dbType: "mysql", connectionString: "host=staging port=3306", createdAt: 2 },
  ];
  return {
    load: vi.fn().mockResolvedValue({
      get: vi.fn().mockReturnValue(MOCK_CONNS),
      set: vi.fn(),
      save: vi.fn(),
    }),
  };
});

describe("Sidebar", () => {
  it("should only show connection error on the FAILED connection item, not all items", async () => {
    const onDbSelect = vi.fn();

    // App.tsx sets activeDbId to the FAILING connection's id when connection fails.
    // So when conn-2 fails: activeDbId="conn-2", connectionError="...".
    // conn-1 (previously active, now inactive) should NOT show the error.
    render(
      <Sidebar
        activeDbId="conn-2"
        onDbSelect={onDbSelect}
        showSidebar={true}
        connectingId={null}
        connectionError="connection refused: host staging unreachable"
        onRetryConnect={vi.fn()}
      />
    );

    // Wait for the async store load to complete and loading state to clear
    await waitFor(() => {
      expect(screen.queryByText("Loading...")).toBeNull();
    });

    // Get all listbox options (role="option")
    const items = screen.getAllByRole("option");
    expect(items).toHaveLength(2);

    // conn-2 is the active (aria-selected=true) item — SHOULD show error
    const conn2Item = items.find((item) => item.getAttribute("aria-selected") === "true");
    expect(conn2Item?.textContent).toContain("Staging DB");
    expect(conn2Item?.textContent).toContain("connection refused");

    // conn-1 is NOT the active item — should NOT show error
    const conn1Item = items.find((item) => item.getAttribute("aria-selected") === "false");
    expect(conn1Item?.textContent).toContain("Production DB");
    expect(conn1Item?.textContent).not.toContain("connection refused");

    // Overall: only 1 error message shown in the sidebar
    const errorMessages = screen.getAllByText(/connection refused/i);
    expect(errorMessages).toHaveLength(1);
  });
});
