import { useState, useEffect, useRef, useCallback } from "react";
import { TopMenuBar } from "./TopMenuBar";
import { LeftSidebar } from "./LeftSidebar";
import { CenterView } from "./CenterView";
import { RightSidebar } from "./RightSidebar";
import { BottomTerminal } from "./BottomTerminal";

// ─── Shared Types ─────────────────────────────────────────────────────────────

export type LogEntry = {
  id: string;
  time: string;
  prefix: "[SYS]" | "[OK]" | "[INFO]" | "[WARN]" | "[RE]";
  message: string;
};

export type HexRow = {
  offset: string;
  bytes: string[];
  ascii: string;
};

export type FlatNode = {
  id: string;
  name: string;
  type: "file" | "folder";
  parentId: string | null;
  isNew: boolean;
  isWorking?: boolean;
};

export type HeuristicBar = {
  label: string;
  pct: number;
  color: string;
};

// ─── Seed / RNG ───────────────────────────────────────────────────────────────

function getSeed(fn: string): number {
  let h = 0;
  for (let i = 0; i < fn.length; i++) {
    h = (Math.imul(31, h) + fn.charCodeAt(i)) >>> 0;
  }
  return h;
}

function mkRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ─── Data Generators ─────────────────────────────────────────────────────────

function genHexRows(rand: () => number): HexRow[] {
  const MZ_ROW  = ["4D","5A","90","00","03","00","00","00","04","00","FF","FF","00","B8","00","00"];
  const MZ2_ROW = ["00","00","00","00","40","00","00","00","00","00","00","00","00","00","00","00"];
  return Array.from({ length: 40 }, (_, i) => {
    const offset = `0x${(i * 16).toString(16).toUpperCase().padStart(8, "0")}`;
    const bytes  = i === 0 ? MZ_ROW : i === 1 ? MZ2_ROW
      : Array.from({ length: 16 }, () =>
          Math.floor(rand() * 256).toString(16).toUpperCase().padStart(2, "0")
        );
    const ascii  = bytes.map(b => {
      const c = parseInt(b, 16);
      return c >= 32 && c <= 126 ? String.fromCharCode(c) : ".";
    }).join("");
    return { offset, bytes, ascii };
  });
}

function genHeuristics(rand: () => number) {
  return [
    { label: "Obfuscation Level", target: 55 + Math.floor(rand() * 40), color: "bg-red-500"   },
    { label: "API Exposure",      target: 25 + Math.floor(rand() * 55), color: "bg-amber-500" },
    { label: "Code Complexity",   target: 65 + Math.floor(rand() * 30), color: "bg-red-500"   },
    { label: "Symbol Coverage",   target: 35 + Math.floor(rand() * 50), color: "bg-cyan-500"  },
    { label: "String Entropy",    target: 60 + Math.floor(rand() * 35), color: "bg-red-500"   },
  ];
}

// ─── 150+ Terminal Messages ───────────────────────────────────────────────────

function genTerminalMsgs(fn: string): Array<{ prefix: LogEntry["prefix"]; message: string }> {
  return [
    // --- Init ---
    { prefix: "[SYS]",  message: `INITIALIZING CORE ENGINE... TARGET: ${fn}` },
    { prefix: "[SYS]",  message: "Allocating analysis workspace (512MB)..." },
    { prefix: "[SYS]",  message: "Loading MQL opcode database v4.2.0..." },
    { prefix: "[OK]",   message: "Opcode database loaded. 8,432 entries across 14 namespaces." },
    { prefix: "[SYS]",  message: "Loading kernel32.dll export table for DLL call mapping..." },
    { prefix: "[OK]",   message: "kernel32.dll: 1,433 exports mapped." },
    { prefix: "[INFO]", message: "Loading ntdll.dll export table..." },
    { prefix: "[OK]",   message: "ntdll.dll: 2,218 exports mapped." },
    // --- PE header ---
    { prefix: "[SYS]",  message: "Parsing PE header..." },
    { prefix: "[OK]",   message: "PE header validated. Signature: MZ (4D5A)" },
    { prefix: "[INFO]", message: "Reading DOS stub at offset 0x0040..." },
    { prefix: "[INFO]", message: "Validating PE optional header magic (0x010B)..." },
    { prefix: "[INFO]", message: "Target architecture detected: x64 (IMAGE_FILE_MACHINE_AMD64)" },
    { prefix: "[INFO]", message: "Image base: 0x0000000140000000 | Entry point: 0x00402B80" },
    { prefix: "[INFO]", message: "Parsing data directory entries (16 slots)..." },
    { prefix: "[INFO]", message: "Enumerating export table..." },
    { prefix: "[INFO]", message: "Scanning relocation table (.reloc section)..." },
    { prefix: "[INFO]", message: "Resolving TLS callbacks at 0x00407A20..." },
    { prefix: "[INFO]", message: "Locating exception handler table..." },
    { prefix: "[INFO]", message: "Extracting version info resource..." },
    { prefix: "[INFO]", message: `Detected file version: 1.0.3 | Product: MetaTrader EA` },
    // --- MetaQuotes fingerprint ---
    { prefix: "[INFO]", message: "Scanning for MetaQuotes build fingerprint..." },
    { prefix: "[WARN]", message: "EX4 magic number mismatch at offset 0x0004. Applying patch..." },
    { prefix: "[OK]",   message: "Compatibility patch applied. Proceeding." },
    { prefix: "[INFO]", message: "MetaQuotes timestamp signature found: 0x52AB2E1C" },
    { prefix: "[INFO]", message: "Build tag: MT4 1353+ (pre-2014 opcode set)" },
    // --- Sections ---
    { prefix: "[SYS]",  message: "Locating PE section table..." },
    { prefix: "[OK]",   message: "Found 6 sections: .text .rdata .data .rsrc .reloc .idata" },
    { prefix: "[INFO]", message: ".text:   284,672 bytes — executable (RX)" },
    { prefix: "[INFO]", message: ".rdata:   92,160 bytes — read-only data (R)" },
    { prefix: "[INFO]", message: ".data:    16,384 bytes — initialized data (RW)" },
    { prefix: "[INFO]", message: ".rsrc:   512,048 bytes — resources (R)" },
    { prefix: "[INFO]", message: ".idata:    4,096 bytes — import directory (R)" },
    // --- Unpacking ---
    { prefix: "[SYS]",  message: "Unpacking EX4 protection wrapper..." },
    { prefix: "[RE]",   message: "Detected LZMA compression in resource segment." },
    { prefix: "[RE]",   message: "Stage 1 unpacker stub identified at 0x00401000..." },
    { prefix: "[SYS]",  message: "Executing in-memory decompression pass..." },
    { prefix: "[OK]",   message: "Decompression complete. Ratio: 1:4.7 | Output: 1,338,624 bytes" },
    { prefix: "[INFO]", message: "Decompressed overlay data: 47,832 bytes" },
    { prefix: "[INFO]", message: "Reconstructing import table from memory dump..." },
    { prefix: "[INFO]", message: "Walking IAT to resolve obfuscated function pointers..." },
    { prefix: "[INFO]", message: "Resolving thunk chain: kernel32.LoadLibraryA → 0x00403110" },
    { prefix: "[INFO]", message: "Identified 3 UPX-style packed segments." },
    // --- Anti-debug ---
    { prefix: "[INFO]", message: "Scanning for anti-debugging constructs..." },
    { prefix: "[WARN]", message: "Anti-debug trap: IsDebuggerPresent() at 0x00401A30" },
    { prefix: "[WARN]", message: "Anti-debug trap: RDTSC timing check at 0x00401B88" },
    { prefix: "[WARN]", message: "Anti-debug trap: NtQueryInformationProcess at 0x00403A10" },
    { prefix: "[WARN]", message: "Heap flag manipulation detected at 0x00403C80" },
    { prefix: "[WARN]", message: "Checking for hardware breakpoint detection (DR register scan)..." },
    { prefix: "[WARN]", message: "Detected VMProtect-style code mutation at 0x004080A0" },
    { prefix: "[WARN]", message: "SEH-based exception trick detected at 0x00408F10" },
    { prefix: "[WARN]", message: "CRC32 self-check routine detected at 0x00407F20. Patching..." },
    { prefix: "[RE]",   message: "Applying bypass patches to all anti-debug traps..." },
    { prefix: "[OK]",   message: "10 anti-debug bypasses installed successfully." },
    // --- Strings / crypto ---
    { prefix: "[SYS]",  message: "Initializing string decryption engine (AES/XOR/RC4)..." },
    { prefix: "[INFO]", message: "Detected XOR-128 cipher at 0x004025F0" },
    { prefix: "[RE]",   message: "Brute-forcing XOR key permutations for segment 1..." },
    { prefix: "[OK]",   message: "XOR key identified: 0xDE AD BE EF" },
    { prefix: "[INFO]", message: "Scanning for Rabbit stream cipher patterns..." },
    { prefix: "[INFO]", message: "RC4 key schedule detected at 0x00416FA0" },
    { prefix: "[RE]",   message: "Decrypting RC4 payload at 0x00417000..." },
    { prefix: "[OK]",   message: "RC4 segment decrypted. 18,432 bytes recovered." },
    { prefix: "[RE]",   message: "Brute-forcing XOR key permutations for segment 2..." },
    { prefix: "[OK]",   message: "XOR segment 2 key: 0xA3 0x7F 0x12 0x4E" },
    { prefix: "[OK]",   message: "4208 strings decrypted and indexed." },
    { prefix: "[SYS]",  message: "Building string reference database..." },
    { prefix: "[INFO]", message: "Identifying UTF-8 encoded string blocks..." },
    { prefix: "[INFO]", message: "Found 12 base64-encoded payloads." },
    { prefix: "[INFO]", message: "Decoding base64 at 0x004A1230: 'mqltrade.com/api/v2'" },
    { prefix: "[INFO]", message: "Identified 23 wide-character (UTF-16LE) strings." },
    { prefix: "[INFO]", message: "Detected ROT13-encoded license key at 0x00412890" },
    // --- Credentials / keys ---
    { prefix: "[INFO]", message: "Scanning for hardcoded credentials and API keys..." },
    { prefix: "[WARN]", message: "API key candidate at 0x0034F2A0 (entropy: 5.81 bpb) — REDACTED" },
    { prefix: "[WARN]", message: "Broker endpoint hardcoded: 'trade.broker-xyz.com:443'" },
    { prefix: "[WARN]", message: "Potential license server URL: 'license.mqlmarket.com/verify'" },
    { prefix: "[WARN]", message: "Hardcoded account number: 8149***12 (partial, masked)" },
    { prefix: "[INFO]", message: "Extracting broker credential strings..." },
    // --- Symbol table ---
    { prefix: "[SYS]",  message: "Building symbol table..." },
    { prefix: "[RE]",   message: "Resolving function signatures via pattern matching..." },
    { prefix: "[OK]",   message: "847 function symbols resolved. 203 remain unresolved." },
    { prefix: "[INFO]", message: "Demangling C++ name-mangled symbols..." },
    { prefix: "[INFO]", message: "Mapping external DLL calls to kernel32.dll..." },
    { prefix: "[INFO]", message: "Cross-referencing import table..." },
    { prefix: "[OK]",   message: "Import table resolved. 23 external API dependencies." },
    { prefix: "[INFO]", message: "Identified 47 global variables." },
    { prefix: "[INFO]", message: "Mapping struct offsets for account info objects..." },
    { prefix: "[RE]",   message: "Reconstructing vtable for class CExpert..." },
    { prefix: "[RE]",   message: "Resolving virtual dispatch calls..." },
    // --- Call graph ---
    { prefix: "[SYS]",  message: "Building function call graph (FCG)..." },
    { prefix: "[OK]",   message: "FCG: 847 nodes, 3,241 directed edges." },
    { prefix: "[INFO]", message: "Identifying leaf functions (no outbound calls)..." },
    { prefix: "[INFO]", message: "Detecting recursive function calls..." },
    { prefix: "[INFO]", message: "Analyzing loop structures..." },
    { prefix: "[INFO]", message: "Reconstructing switch-case jump tables..." },
    { prefix: "[INFO]", message: "Analyzing exception handling blocks (SEH)..." },
    { prefix: "[RE]",   message: "Identifying inline functions..." },
    { prefix: "[RE]",   message: "Tracking pointer arithmetic chains..." },
    // --- AST ---
    { prefix: "[SYS]",  message: "Initializing Abstract Syntax Tree reconstruction engine..." },
    { prefix: "[RE]",   message: "Reconstructing AST for OnInit() [0x00400A10]..." },
    { prefix: "[RE]",   message: "Reconstructing AST for OnTick() [0x00402B80]..." },
    { prefix: "[RE]",   message: "Reconstructing AST for OnDeinit() [0x00401230]..." },
    { prefix: "[RE]",   message: "Reconstructing AST for CalculateLotSize() [0x00401A20]..." },
    { prefix: "[RE]",   message: "Reconstructing AST for ManagePositions() [0x00403C40]..." },
    { prefix: "[RE]",   message: "Reconstructing AST for CheckSpreadFilter() [0x00404A00]..." },
    { prefix: "[RE]",   message: "Reconstructing AST for OnTimer() [0x00405100]..." },
    { prefix: "[INFO]", message: "Reconstructing local variable types via data flow..." },
    { prefix: "[INFO]", message: "Inferring parameter types for 203 unresolved functions..." },
    { prefix: "[OK]",   message: "AST reconstruction complete. 1,203 nodes generated." },
    // --- CFG ---
    { prefix: "[SYS]",  message: "Generating Control Flow Graph..." },
    { prefix: "[INFO]", message: "Computing dominance tree..." },
    { prefix: "[INFO]", message: "Identifying natural loops..." },
    { prefix: "[INFO]", message: "Computing loop induction variables..." },
    { prefix: "[INFO]", message: "Analyzing data dependencies across basic blocks..." },
    { prefix: "[INFO]", message: "Generating register allocation map..." },
    { prefix: "[INFO]", message: "Identifying dead code regions..." },
    { prefix: "[INFO]", message: "Tagging unreachable basic blocks: 14 found." },
    { prefix: "[INFO]", message: "Computing program slices for critical variables..." },
    { prefix: "[INFO]", message: "Extracting predicate logic from conditional jumps..." },
    { prefix: "[OK]",   message: "CFG complete. 847 basic blocks, 2,341 edges." },
    // --- MQL-specific ---
    { prefix: "[INFO]", message: "Validating MQL context table..." },
    { prefix: "[INFO]", message: "Resolving MQL built-in function references..." },
    { prefix: "[INFO]", message: "Mapping OrderSend() parameter types..." },
    { prefix: "[INFO]", message: "Tracking iCustom() external indicator calls..." },
    { prefix: "[INFO]", message: "Analyzing trade volume calculation logic..." },
    { prefix: "[INFO]", message: "Identifying risk management algorithm..." },
    { prefix: "[INFO]", message: "Tracing stop-loss/take-profit calculation tree..." },
    { prefix: "[INFO]", message: "Mapping spread filter conditions..." },
    { prefix: "[INFO]", message: "Detecting magic number usage patterns..." },
    { prefix: "[INFO]", message: "Detected 3 instances of OrderModify()..." },
    { prefix: "[INFO]", message: "Analyzing OnTimer() logic (trade timing)..." },
    { prefix: "[INFO]", message: "Mapping indicator buffer reads (iMA, iRSI, iBands)..." },
    { prefix: "[INFO]", message: "Reconstructing EA input parameter table..." },
    { prefix: "[INFO]", message: "Analyzing ArrayResize() memory allocation patterns..." },
    { prefix: "[INFO]", message: "Detecting custom serialization logic..." },
    { prefix: "[INFO]", message: "Tracing FileOpen/FileWrite calls to /tester/..." },
    { prefix: "[INFO]", message: "Analyzing Virtual Machine opcodes in EX4 bytecode..." },
    { prefix: "[INFO]", message: "Mapping 1,204 VM dispatch table entries..." },
    { prefix: "[RE]",   message: "Decompiling CalculateLotSize() — confidence: 94.2%" },
    { prefix: "[RE]",   message: "Decompiling OnTick() — confidence: 91.8%" },
    { prefix: "[RE]",   message: "Decompiling CheckSpreadFilter() — confidence: 87.4%" },
    { prefix: "[RE]",   message: "Decompiling ManagePositions() — confidence: 89.1%" },
    { prefix: "[OK]",   message: `Source reconstruction complete for ${fn}` },
    // --- Progress markers ---
    { prefix: "[INFO]", message: "Analysis progress: 55%..." },
    { prefix: "[SYS]",  message: "Writing analysis cache to /tmp/mqlre_cache/..." },
    { prefix: "[INFO]", message: "Updating cross-reference database..." },
    { prefix: "[INFO]", message: "Analysis progress: 68%..." },
    { prefix: "[INFO]", message: "Serializing intermediate representation (IR)..." },
    { prefix: "[OK]",   message: "IR serialized. 847 functions, 12,043 statements." },
    { prefix: "[INFO]", message: "Analysis progress: 79%..." },
    { prefix: "[SYS]",  message: "Generating decompiled source draft..." },
    { prefix: "[INFO]", message: "Applying variable name heuristics..." },
    { prefix: "[INFO]", message: "Formatting output code..." },
    { prefix: "[INFO]", message: "Running post-processing cleanup pass..." },
    { prefix: "[INFO]", message: "Analysis progress: 88%..." },
    { prefix: "[INFO]", message: "Confidence calibration for 203 low-confidence functions..." },
    // --- Heuristics ---
    { prefix: "[SYS]",  message: "Starting heuristic analysis engine..." },
    { prefix: "[INFO]", message: "Measuring code section entropy..." },
    { prefix: "[INFO]", message: "String entropy: HIGH (5.91 bits/byte average)" },
    { prefix: "[WARN]", message: "Code virtualization layer in .text at offset 0x8C00" },
    { prefix: "[INFO]", message: "Computing API exposure risk score..." },
    { prefix: "[INFO]", message: "Scanning for known obfuscation fingerprints..." },
    { prefix: "[INFO]", message: "Obfuscation seed identified: 0xCAFE1337" },
    { prefix: "[INFO]", message: "Analysis progress: 95%..." },
    { prefix: "[OK]",   message: "Heuristic scan complete. Threat assessment generated." },
    { prefix: "[INFO]", message: "Analysis progress: 99%..." },
    { prefix: "[OK]",   message: "Analysis pipeline complete. All modules finished." },
    { prefix: "[SYS]",  message: `Report ready. Open CalculateLotSize.mq4 to inspect output.` },
  ];
}

// ─── Bridging messages for long pauses ───────────────────────────────────────

const BRIDGING: Array<{ sys: string; ok: string }> = [
  { sys: "Calculating branch probabilities...",       ok: "Branch analysis complete." },
  { sys: "Resolving cross-reference table...",        ok: "Cross-reference table resolved." },
  { sys: "Deobfuscating virtual machine bytecode...", ok: "VM bytecode deobfuscated." },
  { sys: "Tracing data flow graph...",                ok: "Data flow graph traced." },
  { sys: "Mapping heap allocations...",               ok: "Heap map complete." },
  { sys: "Reconstructing call stack frames...",       ok: "Stack frames reconstructed." },
  { sys: "Analyzing loop invariants...",              ok: "Loop invariants identified." },
  { sys: "Computing dominance frontiers...",          ok: "Dominance frontiers computed." },
  { sys: "Brute-forcing AES-128 block cipher...",     ok: "AES key recovered." },
  { sys: "Scanning for ROP gadgets in .text...",      ok: "ROP gadget scan complete." },
  { sys: "Resolving indirect call targets...",        ok: "Indirect calls resolved." },
  { sys: "Emulating VM dispatcher loop...",           ok: "VM dispatch emulation done." },
  { sys: "Running symbolic constraint solver...",     ok: "Constraints satisfied." },
  { sys: "Evaluating symbolic expressions...",        ok: "Symbolic evaluation complete." },
  { sys: "Decrypting embedded payload segment...",    ok: "Payload decrypted." },
  { sys: "Decompressing segment overlay...",          ok: "Overlay decompressed." },
  { sys: "Walking pointer chain at 0x00404A10...",    ok: "Pointer chain resolved." },
  { sys: "Reconstructing type information...",        ok: "Type info recovered." },
  { sys: "Resolving relocation chain...",             ok: "Relocation chain resolved." },
];

// ─── Tree sequence ────────────────────────────────────────────────────────────

function genTreeSequence(fn: string): FlatNode[] {
  const base = fn.replace(/\.[^.]+$/, "");
  return [
    { id: "root",     name: `${base}_unpacked`,  type: "folder", parentId: null,       isNew: false },
    { id: "experts",  name: "experts",             type: "folder", parentId: "root",     isNew: false },
    { id: "src",      name: `${base}_source.mq4`, type: "file",   parentId: "experts",  isNew: false, isWorking: true },
    { id: "includes", name: "Includes",            type: "folder", parentId: "root",     isNew: false },
    { id: "stdlib",   name: "stdlib.ex4",          type: "file",   parentId: "includes", isNew: false },
    { id: "stderror", name: "stderror.mqh",        type: "file",   parentId: "includes", isNew: false },
    { id: "images",   name: "images",              type: "folder", parentId: "root",     isNew: false },
    { id: "logo",     name: "logo.bmp",            type: "file",   parentId: "images",   isNew: false },
    { id: "btnbuy",   name: "btn_buy.bmp",         type: "file",   parentId: "images",   isNew: false },
    { id: "text",     name: ".text",               type: "file",   parentId: "root",     isNew: false },
    { id: "rdata",    name: ".rdata",              type: "file",   parentId: "root",     isNew: false },
    { id: "data",     name: ".data",               type: "file",   parentId: "root",     isNew: false },
  ];
}

function uid() { return Math.random().toString(36).slice(2, 9); }

function fmtTime(): string {
  const d = new Date();
  return `${d.getHours().toString().padStart(2,"0")}:${d.getMinutes().toString().padStart(2,"0")}:${d.getSeconds().toString().padStart(2,"0")}`;
}

// ─── AST Modal ────────────────────────────────────────────────────────────────

const AST_STATES = [
  "Initializing AST Compiler...",
  "Resolving Memory Pointers...",
  "Bypassing MetaQuotes Obfuscation...",
  "Finalizing Source Code...",
];

function ASTModal({ onDone }: { onDone: () => void }) {
  const [stateIdx, setStateIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setStateIdx(prev => {
        if (prev >= AST_STATES.length - 1) {
          clearInterval(id);
          setTimeout(onDone, 1500);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);
    return () => clearInterval(id);
  }, [onDone]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div
        className="relative flex flex-col items-center gap-6 px-14 py-10 rounded-xl font-mono"
        style={{
          background: "rgba(8, 10, 15, 0.92)",
          border: "1px solid rgba(34, 211, 238, 0.45)",
          boxShadow: "0 0 40px rgba(34, 211, 238, 0.18), 0 0 80px rgba(34, 211, 238, 0.08), inset 0 0 40px rgba(34, 211, 238, 0.04)",
        }}
      >
        <div className="text-[10px] tracking-[0.3em] text-cyan-500/60 uppercase">
          MQL-RE AST Reconstructor v4.2.0
        </div>

        <div className="relative flex items-center justify-center w-16 h-16">
          <div className="absolute inset-0 rounded-full border-2 border-cyan-900/40" />
          <div
            className="absolute inset-0 rounded-full border-2 border-transparent border-t-cyan-400"
            style={{ animation: "spin 0.9s linear infinite" }}
          />
          <div
            className="absolute inset-2 rounded-full border border-transparent border-t-cyan-600/60"
            style={{ animation: "spin 1.4s linear infinite reverse" }}
          />
          <div className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.9)]" />
        </div>

        <div className="text-sm text-cyan-300 tracking-widest text-center min-w-[280px] h-5 transition-all duration-300">
          {AST_STATES[stateIdx]}
        </div>

        <div className="flex gap-1.5 mt-1">
          {AST_STATES.map((_, i) => (
            <div
              key={i}
              className="w-1.5 h-1.5 rounded-full transition-all duration-300"
              style={{
                background: i <= stateIdx ? "rgb(34,211,238)" : "rgba(34,211,238,0.15)",
                boxShadow: i === stateIdx ? "0 0 6px rgba(34,211,238,0.8)" : "none",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export default function DecompilerDashboard() {
  const [filename,        setFilename]        = useState<string | null>(null);
  const [logs,            setLogs]            = useState<LogEntry[]>([]);
  const [visibleTree,     setVisibleTree]     = useState<FlatNode[]>([]);
  const [visibleHexRows,  setVisibleHexRows]  = useState<HexRow[]>([]);
  const [heuristicBars,   setHeuristicBars]   = useState<HeuristicBar[]>([]);
  const [heuristicActive, setHeuristicActive] = useState(false);
  const [threatScore,     setThreatScore]     = useState<number | null>(null);
  const [showModal,       setShowModal]       = useState(false);
  const [sourceCode,      setSourceCode]      = useState<string>("");
  const filenameRef = useRef<string | null>(null);

  const timerIds = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clearAll = () => { timerIds.current.forEach(clearTimeout); timerIds.current = []; };
  useEffect(() => () => clearAll(), []);

  const at = (fn: () => void, ms: number) => {
    const id = setTimeout(fn, ms);
    timerIds.current.push(id);
  };

  const mkLog = (prefix: LogEntry["prefix"], message: string): LogEntry => ({
    id: uid(), time: fmtTime(), prefix, message,
  });

  const handleFileLoad = useCallback((fn: string) => {
    clearAll();
    setFilename(fn);
    setLogs([]);
    setVisibleTree([]);
    setVisibleHexRows([]);
    setHeuristicBars([]);
    setHeuristicActive(false);
    setThreatScore(null);
    setShowModal(false);
    setSourceCode("");
    filenameRef.current = fn;

    const seed     = getSeed(fn);
    const allHex   = genHexRows(mkRand(seed ^ 0x12345678));
    const hTargets = genHeuristics(mkRand(seed ^ 0xABCDEF01));
    const score    = parseFloat((4.5 + mkRand(seed ^ 0x77777777)() * 5).toFixed(1));
    const msgs     = genTerminalMsgs(fn);
    const nodes    = genTreeSequence(fn);
    const logRand  = mkRand(seed ^ 0x55AA55AA);
    const bridgeRand = mkRand(seed ^ 0xDEADC0DE);

    // ── Phase 1 — Terminal (weighted delays) ─────────────────────────────
    // 80% fast (100–600ms), 20% slow (3000–8000ms with bridging message)
    let cum = 0;

    msgs.forEach(({ prefix, message }) => {
      const isSlow = logRand() > 0.8;

      if (isSlow) {
        cum += 150 + Math.floor(logRand() * 350);
        at(() => setLogs(prev => [...prev, mkLog(prefix, message)]), cum);
        cum += 100;
        const bridge = BRIDGING[Math.floor(bridgeRand() * BRIDGING.length)];
        at(() => setLogs(prev => [...prev, mkLog("[SYS]", bridge.sys)]), cum);
        cum += 3000 + Math.floor(logRand() * 5000);
        at(() => setLogs(prev => [...prev, mkLog("[OK]", bridge.ok)]), cum);
        cum += 200;
      } else {
        cum += 100 + Math.floor(logRand() * 500);
        at(() => setLogs(prev => [...prev, mkLog(prefix, message)]), cum);
      }
    });

    // ── Terminal finale — completion + modal trigger ──────────────────
    cum += 800;
    at(() => setLogs(prev => [...prev, mkLog("[SYS]", "REVERSE ENGINEERING COMPLETE.")]), cum);
    cum += 2000;
    at(() => {
      setLogs(prev => [...prev, mkLog("[SYS]", "Launching AST Reconstructor...")]);
    }, cum);
    cum += 2000;
    at(() => setShowModal(true), cum);

    // ── Phase 2 — File tree (starts 25s, one node every 3s) ─────────────
    // src node (index 2) gets isWorking=true; cleared after 130s
    nodes.forEach((node, i) => {
      const nodeAppearAt = 25000 + i * 3000;
      at(() => {
        setVisibleTree(prev => [...prev, { ...node, isNew: true }]);
        at(() =>
          setVisibleTree(prev => prev.map(n => n.id === node.id ? { ...n, isNew: false } : n)),
          1500
        );
      }, nodeAppearAt);

      // Clear working state on src after 2+ minutes
      if (node.id === "src") {
        at(() => {
          setVisibleTree(prev => prev.map(n => n.id === "src" ? { ...n, isWorking: false } : n));
        }, nodeAppearAt + 130_000);
      }
    });

    // ── Phase 3 — Hex rows (starts 45s, stream 40 rows over ~180s) ──────
    // 40 rows, first 2 at 45s, then one every 4.7s → completes ~230s
    at(() => setVisibleHexRows([allHex[0], allHex[1]]), 45_000);
    for (let i = 2; i < allHex.length; i++) {
      const row = allHex[i];
      at(() => setVisibleHexRows(prev => [...prev, row]), 45_000 + (i - 1) * 4_700);
    }

    // ── Phase 4 — Heuristics (starts 3 minutes) ─────────────────────────
    at(() => {
      setHeuristicBars(hTargets.map(h => ({ label: h.label, pct: 0, color: h.color })));
      setThreatScore(score);
      at(() => {
        setHeuristicBars(hTargets.map(h => ({ label: h.label, pct: h.target, color: h.color })));
        setHeuristicActive(true);
      }, 150);
    }, 180_000);
  }, []);

  const handleModalDone = useCallback(async () => {
    setShowModal(false);
    const fn = filenameRef.current;
    if (!fn) return;
    try {
      const res = await fetch("/api/decompile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: fn }),
      });
      const data = await res.json() as { code?: string; error?: string };
      if (data.code) setSourceCode(data.code);
    } catch {
      setSourceCode("// [MQL-RE] Decompilation error — network failure.\n// Please retry.");
    }
  }, []);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#080a0f] text-gray-200">
      <TopMenuBar onFileLoad={handleFileLoad} />
      <div className="flex flex-1 overflow-hidden">
        <LeftSidebar />
        <CenterView
          filename={filename}
          hexRows={visibleHexRows}
          onFileLoad={handleFileLoad}
          sourceCode={sourceCode}
        />
        <RightSidebar
          treeNodes={visibleTree}
          heuristicBars={heuristicBars}
          heuristicActive={heuristicActive}
          threatScore={threatScore}
        />
      </div>
      <BottomTerminal logs={logs} />
      {showModal && <ASTModal onDone={handleModalDone} />}
    </div>
  );
}
