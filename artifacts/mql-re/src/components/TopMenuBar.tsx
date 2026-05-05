import { useState, useEffect, useRef } from "react";
import { FolderOpen, Play, Download, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  onFileLoad: (filename: string) => void;
};

export function TopMenuBar({ onFileLoad }: Props) {
  const [cpu, setCpu] = useState(12);
  const [mem, setMem] = useState(1.4);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setCpu(Math.floor(Math.random() * (18 - 10 + 1) + 10));
      setMem(+(Math.random() * (1.6 - 1.3) + 1.3).toFixed(2));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) { onFileLoad(file.name); e.target.value = ""; }
  };

  return (
    <div className="h-[40px] flex items-center justify-between px-4 border-b border-[#1e2433] bg-[#080a0f] shrink-0">
      <input
        ref={fileInputRef}
        type="file"
        accept=".ex4,.ex5"
        className="hidden"
        onChange={handleChange}
        data-testid="file-input-menubar"
      />

      <div className="font-mono font-bold text-cyan-400 drop-shadow-[0_0_4px_rgba(34,211,238,0.5)] text-sm tracking-tight">
        MQL-RE: Core Engine v4.2.0
      </div>

      <div className="flex items-center gap-6 font-mono text-xs">
        <div className="flex items-center gap-2 text-gray-300">
          <span>CPU: {cpu}%</span>
          <div className="w-16 h-1 bg-gray-700 rounded overflow-hidden">
            <div className="h-full bg-cyan-400 transition-all duration-500" style={{ width: `${cpu}%` }} />
          </div>
        </div>
        <div className="flex items-center gap-2 text-gray-300">
          <span>RAM: {mem.toFixed(2)} GB</span>
          <div className="w-16 h-1 bg-gray-700 rounded overflow-hidden">
            <div className="h-full bg-green-400 transition-all duration-500" style={{ width: `${(mem / 32) * 100}%` }} />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="ghost" size="sm"
          className="h-7 px-2 py-1 text-gray-400 hover:bg-gray-800 hover:text-gray-100 font-mono text-xs"
          onClick={() => fileInputRef.current?.click()}
          data-testid="btn-load-executable"
        >
          <FolderOpen className="w-3.5 h-3.5 mr-1" />
          Load Executable
        </Button>
        <Button variant="ghost" size="sm" className="h-7 px-2 py-1 text-cyan-400 hover:bg-gray-800 hover:text-cyan-300 font-mono text-xs" data-testid="btn-initiate-decompilation">
          <Play className="w-3.5 h-3.5 mr-1" />
          Initiate Decompilation
        </Button>
        <Button variant="ghost" size="sm" className="h-7 px-2 py-1 text-gray-400 hover:bg-gray-800 hover:text-gray-100 font-mono text-xs" data-testid="btn-export-ast">
          <Download className="w-3.5 h-3.5 mr-1" />
          Export AST
        </Button>
        <Button variant="ghost" size="sm" className="h-7 px-2 py-1 text-gray-400 hover:bg-gray-800 hover:text-red-400 font-mono text-xs" data-testid="btn-clear-cache">
          <Trash2 className="w-3.5 h-3.5 mr-1" />
          Clear Cache
        </Button>
      </div>
    </div>
  );
}
