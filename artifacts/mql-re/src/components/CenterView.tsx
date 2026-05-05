import { useState, useRef, useEffect, useCallback } from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { UploadCloud } from "lucide-react";
import { cn } from "@/lib/utils";
import type { HexRow } from "./DecompilerDashboard";

// ─── Upload Zone ──────────────────────────────────────────────────────────────

function UploadZone({ onFileLoad }: { onFileLoad: (fn: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) { onFileLoad(f.name); e.target.value = ""; }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) onFileLoad(f.name);
  };

  return (
    <div className="flex-1 flex items-center justify-center p-12 bg-[#080a0f]">
      <input
        ref={inputRef}
        type="file"
        accept=".ex4,.ex5"
        className="hidden"
        onChange={handleChange}
        data-testid="file-input-zone"
      />
      <div
        onDragOver={e => { e.preventDefault(); setIsDragOver(true); }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "border-2 border-dashed rounded-lg p-16 flex flex-col items-center gap-6 cursor-pointer transition-all duration-300 select-none",
          isDragOver
            ? "border-cyan-400 bg-cyan-400/5 shadow-[0_0_40px_rgba(34,211,238,0.12)]"
            : "border-[#1e2433] hover:border-cyan-900 hover:bg-cyan-950/10"
        )}
        data-testid="upload-zone"
      >
        <UploadCloud
          className={cn(
            "w-16 h-16 transition-colors duration-300",
            isDragOver ? "text-cyan-400" : "text-gray-700"
          )}
        />
        <div className="text-center space-y-2">
          <div className="font-mono text-base font-semibold tracking-[0.2em] text-gray-300">
            DROP TARGET BINARY
          </div>
          <div className="font-mono text-xs tracking-[0.15em] text-gray-600">
            [ .EX4 / .EX5 ACCEPTED ]
          </div>
        </div>
        <button
          onClick={e => { e.stopPropagation(); inputRef.current?.click(); }}
          className="font-mono text-xs px-5 py-1.5 border border-[#1e3a3a] text-cyan-600 rounded hover:bg-cyan-950/40 hover:border-cyan-700 hover:text-cyan-400 transition-all"
          data-testid="btn-browse-files"
        >
          BROWSE FILES
        </button>
        <div className="font-mono text-[10px] text-gray-700 tracking-widest text-center">
          MQL-RE CORE ENGINE v4.2.0 — AWAITING INPUT
        </div>
      </div>
    </div>
  );
}

// ─── Hex Editor ───────────────────────────────────────────────────────────────

function HexEditor({ filename, rows }: { filename: string; rows: HexRow[] }) {
  const [activeTab, setActiveTab] = useState("Raw Bytes");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [rows]);

  return (
    <Panel defaultSize={45} minSize={20} className="flex flex-col bg-[#0a0c12]">
      <div className="h-10 border-b border-[#1e2433] flex items-center px-4 shrink-0 bg-[#080a0f] gap-4">
        <span className="text-[11px] font-sans font-semibold tracking-widest text-gray-500 uppercase">Hex Editor</span>
        <span className="text-xs font-mono text-cyan-400">{filename}</span>
        <span className="text-[10px] font-mono text-gray-600">
          [0x00000000 - 0x0000FFFF]
        </span>
        <div className="ml-auto flex gap-0.5">
          {["Raw Bytes", "Strings", "Symbols"].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              data-testid={`hex-tab-${tab.replace(" ", "-")}`}
              className={cn(
                "px-3 py-1 text-xs font-mono rounded transition-colors",
                activeTab === tab
                  ? "bg-[#1e2433] text-gray-100"
                  : "text-gray-600 hover:text-gray-400 hover:bg-[#151820]"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-auto p-3 font-mono text-xs">
        {rows.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <span className="text-gray-700 text-xs tracking-widest">AWAITING BINARY INPUT</span>
          </div>
        ) : (
          <>
            <table className="w-full border-collapse">
              <thead>
                <tr className="text-gray-600 text-left sticky top-0 bg-[#0a0c12]">
                  <th className="font-normal pb-2 w-28">OFFSET</th>
                  {Array.from({ length: 16 }, (_, i) => (
                    <th key={i} className="font-normal pb-2 w-7 text-center">
                      {i.toString(16).toUpperCase().padStart(2, "0")}
                    </th>
                  ))}
                  <th className="font-normal pb-2 pl-4">ASCII</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, ri) => (
                  <tr
                    key={row.offset}
                    className={cn(
                      "hover:bg-[#1e2433]/40 transition-colors",
                      ri % 4 === 0 && "bg-cyan-950/10"
                    )}
                  >
                    <td className="text-cyan-500 py-0.5 pr-4">{row.offset}</td>
                    {row.bytes.map((b, ci) => (
                      <td key={ci} className="py-0.5 text-center">
                        <span className={cn(
                          "px-0.5 rounded",
                          ri === 0 && ci < 4
                            ? "bg-cyan-400/20 text-cyan-300"
                            : ri % 4 === 0 && ci === 8
                              ? "bg-cyan-400 text-black text-[10px]"
                              : "text-gray-400"
                        )}>
                          {b}
                        </span>
                      </td>
                    ))}
                    <td className="text-green-500/80 py-0.5 pl-4 whitespace-pre tracking-wider">
                      {row.ascii}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div ref={bottomRef} className="h-px" />
          </>
        )}
      </div>
    </Panel>
  );
}

// ─── Decompiled Source ────────────────────────────────────────────────────────

const CHUNK_SIZE = 18;
const CHUNK_INTERVAL_MS = 25;

function DecompiledSource({ filename, sourceCode }: { filename: string; sourceCode: string }) {
  const [activeTab, setActiveTab] = useState("Source");
  const [displayed, setDisplayed] = useState("");
  const [charIdx, setCharIdx] = useState(0);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const baseName = filename.replace(/\.[^.]+$/, "");

  // Reset typewriter when new sourceCode arrives
  useEffect(() => {
    if (!sourceCode) {
      setDisplayed("");
      setCharIdx(0);
      setIsDecrypting(false);
      return;
    }
    setDisplayed("");
    setCharIdx(0);
    setIsDecrypting(true);
  }, [sourceCode]);

  // Drive the typewriter
  useEffect(() => {
    if (!sourceCode || charIdx >= sourceCode.length) return;

    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setCharIdx(prev => {
        const next = Math.min(prev + CHUNK_SIZE, sourceCode.length);
        setDisplayed(sourceCode.slice(0, next));
        if (next >= sourceCode.length && intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
          setIsDecrypting(false);
        }
        return next;
      });
    }, CHUNK_INTERVAL_MS);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [sourceCode, charIdx === 0 ? charIdx : undefined]); // eslint-disable-line

  // Auto-scroll as content grows
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [displayed]);

  const isTyping = sourceCode && charIdx < sourceCode.length;

  return (
    <Panel defaultSize={55} minSize={20} className="flex flex-col bg-[#0a0c12]">
      <div className="h-10 border-b border-[#1e2433] flex items-center px-4 shrink-0 bg-[#080a0f] gap-4">
        <span className="text-[11px] font-sans font-semibold tracking-widest text-gray-500 uppercase">Decompiled Source</span>
        <span className="text-xs font-mono text-green-400">{baseName}_source.mq4</span>
        {sourceCode && (
          <span className="text-[10px] font-mono bg-cyan-900/30 text-cyan-400 px-1.5 py-0.5 rounded border border-cyan-800/50">
            94.2%
          </span>
        )}
        {isTyping && (
          <span className="text-[10px] font-mono text-yellow-400/70 tracking-wider animate-pulse">
            WRITING...
          </span>
        )}
        <div className="ml-auto flex gap-0.5">
          {["Source", "AST", "CFG", "Symbols"].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              data-testid={`src-tab-${tab}`}
              className={cn(
                "px-3 py-1 text-xs font-mono rounded transition-colors",
                activeTab === tab
                  ? "bg-[#1e2433] text-gray-100"
                  : "text-gray-600 hover:text-gray-400 hover:bg-[#151820]"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed">
        {!sourceCode ? (
          <div className="flex flex-col items-center justify-center h-full gap-3">
            <div className="text-gray-700 text-xs tracking-[0.25em] uppercase">
              Awaiting AST Reconstruction
            </div>
            <div className="text-gray-800 text-[10px] tracking-widest">
              — Source will appear after decompilation completes —
            </div>
          </div>
        ) : (
          <div className="flex">
            <div className="flex flex-col text-gray-700 select-none pr-4 text-right border-r border-[#1e2433] mr-4 min-w-[2.5rem] text-xs leading-relaxed shrink-0">
              {displayed.split("\n").map((_, i) => (
                <span key={i} className="leading-relaxed">{i + 1}</span>
              ))}
            </div>
            <div className={cn(
              "flex-1 whitespace-pre text-xs leading-relaxed text-gray-300",
              isDecrypting && "text-blur-pulse"
            )}>
              {displayed}
              {isTyping && (
                <span
                  className="inline-block w-[7px] h-[13px] bg-cyan-400 ml-0.5 align-text-bottom"
                  style={{ animation: "blink 0.7s step-end infinite" }}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </Panel>
  );
}

// ─── Main Export ──────────────────────────────────────────────────────────────

type Props = {
  filename: string | null;
  hexRows: HexRow[];
  onFileLoad: (fn: string) => void;
  sourceCode: string;
};

export function CenterView({ filename, hexRows, onFileLoad, sourceCode }: Props) {
  if (!filename) {
    return (
      <div className="flex-1 flex overflow-hidden bg-[#080a0f]">
        <UploadZone onFileLoad={onFileLoad} />
      </div>
    );
  }

  return (
    <PanelGroup direction="vertical" className="flex-1 overflow-hidden">
      <HexEditor filename={filename} rows={hexRows} />
      <PanelResizeHandle
        className="h-[3px] bg-[#1e2433] hover:bg-cyan-500/50 cursor-row-resize transition-colors shrink-0"
        data-testid="center-resize-handle"
      />
      <DecompiledSource filename={filename} sourceCode={sourceCode} />
    </PanelGroup>
  );
}
