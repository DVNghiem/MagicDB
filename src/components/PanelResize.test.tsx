/**
 * PanelResize.test.tsx
 *
 * Structural regression test for panel resize handles.
 *
 * Tests the SOURCE CODE structure of src/App.tsx to verify the
 * react-resizable-panels integration is correct. Actual resize
 * behavior must be verified manually (library uses ResizeObserver
 * not available in jsdom).
 */
// @ts-nocheck — node APIs for reading source file in vitest test
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";

const __dirname = dirname(fileURLToPath(import.meta.url));
const APP_TSX = readFileSync(resolve(__dirname, "../../src/App.tsx"), "utf-8");

describe("Panel resize source structure", () => {
  it("outer Group should NOT have display:flex inline (library sets it)", () => {
    // The outer Group sets display:flex which conflicts with the library's
    // internal flex management. It should use only { flex: 1, overflow: "hidden" }
    const outerGroupMatch = APP_TSX.match(
      /<Group[^>]*orientation="horizontal"[^>]*style=\{\{\s*([^}]+)\s*\}\}/
    );
    expect(outerGroupMatch).toBeTruthy();
    const styleContent = outerGroupMatch![1];
    // Should NOT contain display:"flex" or display:'flex' or display:`flex`
    expect(styleContent).not.toMatch(/display\s*:\s*["']flex["']/);
    // Should have flex: 1
    expect(styleContent).toMatch(/flex\s*:\s*1/);
  });

  it("inner horizontal Group should have Panel children with height:100%", () => {
    // Find the inner Group (orientation="horizontal") and verify it has
    // Panel components as children with style={{ height: "100%" }}
    const innerGroupStart = APP_TSX.indexOf(
      'orientation="horizontal"',
      APP_TSX.indexOf('orientation="horizontal"') + 1 // second occurrence
    );
    expect(innerGroupStart).toBeGreaterThan(0);

    // Extract the inner Group JSX block (rough extraction for structural check)
    const afterInnerGroup = APP_TSX.slice(innerGroupStart);

    // Both Panel children should have style={{ height: "100%" }}
    const panelStyleMatches = afterInnerGroup.match(
      /<Panel[^>]*style=\{\{\s*height\s*:\s*["']100%["']\s*\}\}/g
    );
    expect(panelStyleMatches).toBeTruthy();
    expect(panelStyleMatches!.length).toBeGreaterThanOrEqual(2);
  });

  it("Separator between panels should have width:3 and cursor:col-resize", () => {
    // The separator in the inner group should have width:3 and cursor:"col-resize"
    const lastHorizontalGroup = APP_TSX.lastIndexOf('orientation="horizontal"');
    const afterLastGroup = APP_TSX.slice(lastHorizontalGroup);
    const separatorMatch = afterLastGroup.match(
      /<Separator[^>]*style=\{\{\s*([^}]+)\s*\}\}/
    );
    expect(separatorMatch).toBeTruthy();
    const sepStyle = separatorMatch![1];
    expect(sepStyle).toMatch(/width\s*:\s*3/);
    expect(sepStyle).toMatch(/cursor\s*:\s*["']col-resize["']/);
  });

  it("Panel children should have defaultSize 50 for 50/50 split", () => {
    // QueryWorkspace and MagicChat panels should both have defaultSize=50
    const defaultSizeMatches = APP_TSX.match(
      /<Panel[^>]*defaultSize=\{50\}/g
    );
    expect(defaultSizeMatches).toBeTruthy();
    expect(defaultSizeMatches!.length).toBe(2);
  });

  it("Panels should have explicit ids for stable defaultLayout", () => {
    // Panels should have id="query-editor" and id="magic-chat"
    expect(APP_TSX).toMatch(/id="query-editor"/);
    expect(APP_TSX).toMatch(/id="magic-chat"/);
  });

  it("Group should have defaultLayout to force 50/50 on every load", () => {
    // The Group should have defaultLayout prop containing both panel IDs at 50 each
    expect(APP_TSX).toMatch(/defaultLayout.*query-editor.*50/);
    expect(APP_TSX).toMatch(/defaultLayout.*magic-chat.*50/);
  });

  it("Both Groups should have explicit id props for stable localStorage keys", () => {
    // Outer sidebar Group and inner workspace Group should have explicit ids
    expect(APP_TSX).toMatch(/id="sidebar-layout"/);
    expect(APP_TSX).toMatch(/id="workspace-split"/);
  });

  it("CSS should override panel overflow to hidden and use explicit flex-grow", () => {
    // The library hardcodes overflow:visible on Panel roots, causing ResizeObserver
    // to measure wrong dimensions. The fix: overflow:hidden + explicit flex-grow
    // (NOT flex shorthand — flex shorthand does NOT override inline flexGrow property)
    const CSS = readFileSync(resolve(process.cwd(), "src/index.css"), "utf-8");
    expect(CSS).toMatch(/\[data-panel\]\s*\{[^}]*overflow:\s*hidden/);
    // Must use flex-grow, flex-shrink, flex-basis EXPLICITLY (not shorthand)
    expect(CSS).toMatch(/flex-grow:\s*1\s*!important/);
    expect(CSS).toMatch(/flex-basis:\s*0%/);
  });
});
