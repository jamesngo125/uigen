import { Loader2 } from "lucide-react";

interface ToolInvocation {
  toolName: string;
  args: Record<string, any>;
  state: string;
  result?: any;
}

export function getToolCallLabel(toolInvocation: ToolInvocation): string {
  const { toolName, args } = toolInvocation;
  const path = args?.path || "";

  if (toolName === "str_replace_editor") {
    switch (args?.command) {
      case "create":
        return `Created ${path}`;
      case "str_replace":
        return `Edited ${path}`;
      case "insert":
        return `Edited ${path}`;
      case "view":
        return `Viewed ${path}`;
    }
  }

  if (toolName === "file_manager") {
    switch (args?.command) {
      case "rename":
        return `Renamed ${path} → ${args?.new_path || ""}`;
      case "delete":
        return `Deleted ${path}`;
    }
  }

  return toolName;
}

interface ToolCallLabelProps {
  toolInvocation: ToolInvocation;
}

export function ToolCallLabel({ toolInvocation }: ToolCallLabelProps) {
  const label = getToolCallLabel(toolInvocation);
  const isComplete = toolInvocation.state === "result" && toolInvocation.result;

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      {isComplete ? (
        <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
      ) : (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      )}
      <span className="text-neutral-700">{label}</span>
    </div>
  );
}
