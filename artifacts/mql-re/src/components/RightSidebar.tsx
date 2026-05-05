import { useState } from "react";
import { ChevronRight, ChevronDown, Folder, FolderOpen, File, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { FlatNode, HeuristicBar } from "./DecompilerDashboard";

// ─── File Tree ────────────────────────────────────────────────────────────────

function FileTree({ nodes }: { nodes: FlatNode[] }) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    root: true, experts: true, includes: true, images: true,
  });
  const [selected, setSelected] = useState<string | null>(null);

  const toggle = (id: string) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  const renderChildren = (parentId: string | null, level: number) => {
    const children = nodes.filter(n => n.parentId === parentId);
    return children.map(node => {
      const isExpanded = !!expanded[node.id];
      const isSelected = selected === node.id;
      const isFolder = node.type === "folder";

      return (
        <div key={node.id}>
          <div
            onClick={() => { setSelected(node.id); if (isFolder) toggle(node.id); }}
            data-testid={`tree-node-${node.id}`}
            className={cn(
              "flex items-center py-[3px] cursor-pointer transition-all duration-200 group",
              isSelected ? "bg-cyan-500/10" : "hover:bg-[#151820]",
              node.isNew && "bg-cyan-400/8 shadow-[inset_0_0_12px_rgba(34,211,238,0.08)]"
            )}
            style={{ paddingLeft: `${level * 12 + 6}px` }}
          >
            <span className="w-3.5 h-3.5 mr-1 flex items-center justify-center text-gray-600 shrink-0">
              {isFolder
                ? isExpanded
                  ? <ChevronDown className="w-3 h-3" />
                  : <ChevronRight className="w-3 h-3" />
                : null}
            </span>
            <span className={cn(
              "mr-1.5 shrink-0 transition-colors duration-200",
              node.isNew ? "text-cyan-400" : isSelected ? "text-cyan-400" : "text-gray-500"
            )}>
              {isFolder
                ? isExpanded
                  ? <FolderOpen className="w-3.5 h-3.5" />
                  : <Folder className="w-3.5 h-3.5" />
                : <File className="w-3 h-3" />}
            </span>
            <span className={cn(
              "truncate text-[11px] font-mono transition-colors duration-200",
              node.isNew ? "text-cyan-300" : isSelected ? "text-cyan-400" : "text-gray-400"
            )}>
              {node.name}
            </span>
            {node.isNew && !node.isWorking && (
              <span className="ml-1.5 text-[9px] font-mono text-cyan-500/70 shrink-0">NEW</span>
            )}
            {node.isWorking && (
              <span className="ml-1.5 flex items-center gap-1 shrink-0">
                <Loader2 className="w-2.5 h-2.5 text-yellow-400 animate-spin" />
                <span className="text-[9px] font-mono text-yellow-400/80">[working...]</span>
              </span>
            )}
          </div>
          {isFolder && isExpanded && renderChildren(node.id, level + 1)}
        </div>
      );
    });
  };

  if (nodes.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <span className="text-gray-700 text-[10px] font-mono tracking-widest">AWAITING EXTRACTION</span>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto py-1">
      {renderChildren(null, 0)}
    </div>
  );
}

// ─── Heuristics Panel ─────────────────────────────────────────────────────────

type HeuristicsProps = {
  bars: HeuristicBar[];
  active: boolean;
  threatScore: number | null;
};

function HeuristicsPanel({ bars, active, threatScore }: HeuristicsProps) {
  if (bars.length === 0) {
    return (
      <div className="flex-1 flex flex-col">
        <div className="p-3 border-b border-[#1e2433] shrink-0">
          <h2 className="text-gray-600 text-[10px] tracking-widest font-sans font-semibold uppercase">Heuristic Analysis</h2>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <span className="text-gray-700 text-[10px] font-mono tracking-widest">PENDING SCAN</span>
        </div>
      </div>
    );
  }

  const getThreatColor = (score: number) =>
    score >= 7.5 ? "text-red-400 drop-shadow-[0_0_6px_rgba(248,113,113,0.4)]"
    : score >= 5 ? "text-amber-400"
    : "text-green-400";

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="p-3 border-b border-[#1e2433] shrink-0">
        <h2 className="text-gray-400 text-[10px] tracking-widest font-sans font-semibold uppercase">Heuristic Analysis</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-5">
        <div className="space-y-3">
          {bars.map(bar => (
            <div key={bar.label} className="space-y-1">
              <div className="flex justify-between font-mono text-[10px]">
                <span className="text-gray-400">{bar.label}</span>
                <span className={cn(
                  "font-semibold",
                  bar.pct >= 75 ? "text-red-400" : bar.pct >= 50 ? "text-amber-400" : "text-cyan-400"
                )}>
                  {bar.pct}%
                </span>
              </div>
              <div className="w-full h-1.5 bg-gray-800/80 rounded-full overflow-hidden">
                <div
                  className={cn("h-full rounded-full", bar.color)}
                  style={{
                    width: `${bar.pct}%`,
                    transition: active ? "width 10s cubic-bezier(0.25, 0.46, 0.45, 0.94)" : "none",
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          <span className="px-2 py-0.5 rounded bg-red-500/10 border border-red-500/20 text-red-500 text-[9px] font-mono">ANTI-DEBUG</span>
          <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[9px] font-mono">ENCRYPTED STRINGS</span>
          <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[9px] font-mono">DYNAMIC IMPORTS</span>
          <span className="px-2 py-0.5 rounded bg-red-500/10 border border-red-500/20 text-red-500 text-[9px] font-mono">CODE VIRTUALIZATION</span>
          <span className="px-2 py-0.5 rounded bg-gray-500/10 border border-gray-500/20 text-gray-500 text-[9px] font-mono">TIMING CHECKS</span>
        </div>

        {threatScore !== null && (
          <div className="pt-3 border-t border-[#1e2433]">
            <div className="text-[10px] font-sans text-gray-500 mb-1 tracking-widest uppercase">Threat Score</div>
            <div className={cn("font-mono text-2xl font-bold", getThreatColor(threatScore))}>
              {threatScore.toFixed(1)}{" "}
              <span className="text-sm font-normal text-gray-600">/ 10</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Export ──────────────────────────────────────────────────────────────

type Props = {
  treeNodes: FlatNode[];
  heuristicBars: HeuristicBar[];
  heuristicActive: boolean;
  threatScore: number | null;
};

export function RightSidebar({ treeNodes, heuristicBars, heuristicActive, threatScore }: Props) {
  return (
    <div className="w-[240px] bg-[#080a0f] border-l border-[#1e2433] shrink-0 flex flex-col overflow-hidden">
      <div className="h-[40%] border-b border-[#1e2433] flex flex-col overflow-hidden">
        <div className="p-3 border-b border-[#1e2433] shrink-0">
          <h2 className="text-green-500 text-[10px] tracking-widest font-sans font-semibold uppercase">File Structure</h2>
        </div>
        <FileTree nodes={treeNodes} />
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        <HeuristicsPanel bars={heuristicBars} active={heuristicActive} threatScore={threatScore} />
      </div>
    </div>
  );
}
