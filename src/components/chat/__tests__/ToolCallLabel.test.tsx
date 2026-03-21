import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolCallLabel, getToolCallLabel } from "../ToolCallLabel";

afterEach(() => {
  cleanup();
});

test("shows 'Created' for str_replace_editor create command", () => {
  const label = getToolCallLabel({
    toolName: "str_replace_editor",
    args: { command: "create", path: "/App.jsx" },
    state: "result",
    result: "Success",
  });
  expect(label).toBe("Created /App.jsx");
});

test("shows 'Edited' for str_replace_editor str_replace command", () => {
  const label = getToolCallLabel({
    toolName: "str_replace_editor",
    args: { command: "str_replace", path: "/components/Card.jsx" },
    state: "result",
    result: "Success",
  });
  expect(label).toBe("Edited /components/Card.jsx");
});

test("shows 'Edited' for str_replace_editor insert command", () => {
  const label = getToolCallLabel({
    toolName: "str_replace_editor",
    args: { command: "insert", path: "/utils.ts" },
    state: "result",
    result: "Success",
  });
  expect(label).toBe("Edited /utils.ts");
});

test("shows 'Viewed' for str_replace_editor view command", () => {
  const label = getToolCallLabel({
    toolName: "str_replace_editor",
    args: { command: "view", path: "/index.tsx" },
    state: "result",
    result: "Success",
  });
  expect(label).toBe("Viewed /index.tsx");
});

test("shows 'Renamed' for file_manager rename command", () => {
  const label = getToolCallLabel({
    toolName: "file_manager",
    args: { command: "rename", path: "/old.tsx", new_path: "/new.tsx" },
    state: "result",
    result: "Success",
  });
  expect(label).toBe("Renamed /old.tsx → /new.tsx");
});

test("shows 'Deleted' for file_manager delete command", () => {
  const label = getToolCallLabel({
    toolName: "file_manager",
    args: { command: "delete", path: "/temp.tsx" },
    state: "result",
    result: "Success",
  });
  expect(label).toBe("Deleted /temp.tsx");
});

test("shows raw tool name for unknown tools", () => {
  const label = getToolCallLabel({
    toolName: "some_unknown_tool",
    args: {},
    state: "result",
    result: "Success",
  });
  expect(label).toBe("some_unknown_tool");
});

test("renders green dot for completed tool calls", () => {
  const { container } = render(
    <ToolCallLabel
      toolInvocation={{
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
        state: "result",
        result: "Success",
      }}
    />
  );
  expect(container.querySelector(".bg-emerald-500")).toBeTruthy();
  expect(screen.getByText("Created /App.jsx")).toBeDefined();
});

test("renders spinner for in-progress tool calls", () => {
  const { container } = render(
    <ToolCallLabel
      toolInvocation={{
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
        state: "call",
      }}
    />
  );
  expect(container.querySelector(".animate-spin")).toBeTruthy();
  expect(screen.getByText("Created /App.jsx")).toBeDefined();
});
