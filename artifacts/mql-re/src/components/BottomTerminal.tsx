import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import type { LogEntry } from "./DecompilerDashboard";

const getPrefixColor = (prefix: string) => {
  switch (prefix) {
    case "[SYS]":  return "text-cyan-400";
    case "[WARN]": return "text-amber-400";
    case "[INFO]": return "text-blue-400";
    case "[OK]":   return "text-green-400";
    case "[RE]":   return "text-purple-400";
    default:       return "text-gray-400";
  }
};

type Props = {
  logs: LogEntry[];
};

export function BottomTerminal({ logs }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [logs]);

  return (
    <div className="h-[160px] bg-[#030405] border-t border-[#1e2433] shrink-0 flex flex-col">
      <div className="h-7 border-b border-[#1e2433] flex items-center px-4 bg-[#060809] shrink-0 gap-3">
        <h2 className="text-green-400 text-[10px] font-mono font-semibold tracking-widest">SYSTEM TERMINAL</h2>
        <div className="flex items-center gap-1.5">
          <div className={cn(
            "w-1.5 h-1.5 rounded-full",
            logs.length > 0 ? "bg-green-500 animate-pulse" : "bg-gray-700"
          )} />
          <span className="text-gray-600 text-[9px] font-mono tracking-widest">
            {logs.length > 0 ? "LIVE" : "IDLE"}
          </span>
        </div>
        {logs.length > 0 && (
          <span className="ml-auto text-gray-700 text-[9px] font-mono">{logs.length} entries</span>
        )}
      </div>

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-3 py-1.5 font-mono text-[11px] leading-5 space-y-0"
      >
        {logs.length === 0 ? (
          <div className="flex items-center h-full">
            <span className="text-gray-800 tracking-widest text-[10px]">
              — LOAD A TARGET BINARY TO BEGIN ANALYSIS —
            </span>
          </div>
        ) : (
          logs.map(log => (
            <div key={log.id} className="flex gap-2 hover:bg-white/[0.02] px-1 rounded">
              <span className="text-gray-700 shrink-0 tabular-nums">{log.time}</span>
              <span className={cn("shrink-0 w-[46px] font-semibold", getPrefixColor(log.prefix))}>
                {log.prefix}
              </span>
              <span className="text-gray-300">{log.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
