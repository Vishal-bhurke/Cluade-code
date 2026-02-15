import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocationDisplay } from "../ToolInvocationDisplay";

afterEach(() => {
  cleanup();
});

function makeTool(overrides: {
  toolName: string;
  args?: Record<string, unknown>;
  state?: string;
  result?: unknown;
}) {
  return {
    toolCallId: "test-id",
    toolName: overrides.toolName,
    args: overrides.args ?? {},
    state: overrides.state ?? "result",
    result: overrides.result ?? "Success",
  };
}

// --- str_replace_editor ---

test("shows 'Creating filename' for str_replace_editor create command", () => {
  render(
    <ToolInvocationDisplay
      tool={makeTool({
        toolName: "str_replace_editor",
        args: { command: "create", path: "/src/components/App.tsx" },
      })}
    />
  );
  expect(screen.getByText("Creating App.tsx")).toBeDefined();
});

test("shows 'Editing filename' for str_replace_editor str_replace command", () => {
  render(
    <ToolInvocationDisplay
      tool={makeTool({
        toolName: "str_replace_editor",
        args: { command: "str_replace", path: "/src/utils/helpers.ts" },
      })}
    />
  );
  expect(screen.getByText("Editing helpers.ts")).toBeDefined();
});

test("shows 'Editing filename' for str_replace_editor insert command", () => {
  render(
    <ToolInvocationDisplay
      tool={makeTool({
        toolName: "str_replace_editor",
        args: { command: "insert", path: "/src/index.tsx" },
      })}
    />
  );
  expect(screen.getByText("Editing index.tsx")).toBeDefined();
});

test("shows 'Viewing filename' for str_replace_editor view command", () => {
  render(
    <ToolInvocationDisplay
      tool={makeTool({
        toolName: "str_replace_editor",
        args: { command: "view", path: "/src/styles.css" },
      })}
    />
  );
  expect(screen.getByText("Viewing styles.css")).toBeDefined();
});

test("shows 'Reverting filename' for str_replace_editor undo_edit command", () => {
  render(
    <ToolInvocationDisplay
      tool={makeTool({
        toolName: "str_replace_editor",
        args: { command: "undo_edit", path: "/src/App.tsx" },
      })}
    />
  );
  expect(screen.getByText("Reverting App.tsx")).toBeDefined();
});

test("falls back to 'Editing filename' for unknown str_replace_editor command", () => {
  render(
    <ToolInvocationDisplay
      tool={makeTool({
        toolName: "str_replace_editor",
        args: { command: "unknown_cmd", path: "/src/App.tsx" },
      })}
    />
  );
  expect(screen.getByText("Editing App.tsx")).toBeDefined();
});

test("shows 'Editing file' when str_replace_editor has no path", () => {
  render(
    <ToolInvocationDisplay
      tool={makeTool({
        toolName: "str_replace_editor",
        args: { command: "str_replace" },
      })}
    />
  );
  expect(screen.getByText("Editing file")).toBeDefined();
});

// --- file_manager ---

test("shows 'Renaming filename' for file_manager rename command", () => {
  render(
    <ToolInvocationDisplay
      tool={makeTool({
        toolName: "file_manager",
        args: { command: "rename", path: "/src/old.tsx" },
      })}
    />
  );
  expect(screen.getByText("Renaming old.tsx")).toBeDefined();
});

test("shows 'Deleting filename' for file_manager delete command", () => {
  render(
    <ToolInvocationDisplay
      tool={makeTool({
        toolName: "file_manager",
        args: { command: "delete", path: "/src/unused.ts" },
      })}
    />
  );
  expect(screen.getByText("Deleting unused.ts")).toBeDefined();
});

test("shows 'Managing files' for file_manager with unknown command", () => {
  render(
    <ToolInvocationDisplay
      tool={makeTool({
        toolName: "file_manager",
        args: { command: "unknown" },
      })}
    />
  );
  expect(screen.getByText("Managing files")).toBeDefined();
});

// --- Unknown tool ---

test("falls back to raw tool name for unknown tools", () => {
  render(
    <ToolInvocationDisplay
      tool={makeTool({
        toolName: "some_other_tool",
        args: {},
      })}
    />
  );
  expect(screen.getByText("some_other_tool")).toBeDefined();
});

// --- Status indicators ---

test("shows green dot when tool is complete", () => {
  const { container } = render(
    <ToolInvocationDisplay
      tool={makeTool({
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.tsx" },
        state: "result",
        result: "Success",
      })}
    />
  );
  expect(container.querySelector(".bg-emerald-500")).toBeDefined();
  expect(container.querySelector(".animate-spin")).toBeNull();
});

test("shows spinner when tool is in progress", () => {
  const { container } = render(
    <ToolInvocationDisplay
      tool={makeTool({
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.tsx" },
        state: "call",
        result: undefined,
      })}
    />
  );
  expect(container.querySelector(".animate-spin")).toBeDefined();
  expect(container.querySelector(".bg-emerald-500")).toBeNull();
});

// --- Filename extraction ---

test("extracts filename from deeply nested path", () => {
  render(
    <ToolInvocationDisplay
      tool={makeTool({
        toolName: "str_replace_editor",
        args: { command: "create", path: "/src/components/ui/button/Button.tsx" },
      })}
    />
  );
  expect(screen.getByText("Creating Button.tsx")).toBeDefined();
});

test("handles bare filename without directory", () => {
  render(
    <ToolInvocationDisplay
      tool={makeTool({
        toolName: "str_replace_editor",
        args: { command: "create", path: "index.html" },
      })}
    />
  );
  expect(screen.getByText("Creating index.html")).toBeDefined();
});

test("handles Windows-style backslash paths", () => {
  render(
    <ToolInvocationDisplay
      tool={makeTool({
        toolName: "str_replace_editor",
        args: { command: "create", path: "src\\components\\Card.tsx" },
      })}
    />
  );
  expect(screen.getByText("Creating Card.tsx")).toBeDefined();
});
