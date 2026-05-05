import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";

export function LeftSidebar() {
  return (
    <div className="w-[220px] bg-[#080a0f] border-r border-[#1e2433] overflow-y-auto p-3 space-y-6 shrink-0 flex flex-col">
      <div className="space-y-4">
        <h2 className="text-green-500 text-xs tracking-widest font-sans font-semibold">CONFIGURATION</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="font-mono text-xs text-gray-300">Heuristic Obfuscation Bypass</label>
            <Switch defaultChecked data-testid="switch-heuristic-obfuscation" />
          </div>
          <div className="flex items-center justify-between">
            <label className="font-mono text-xs text-gray-300">Reconstruct Symbol Tables</label>
            <Switch defaultChecked data-testid="switch-reconstruct-symbols" />
          </div>
          <div className="flex items-center justify-between">
            <label className="font-mono text-xs text-gray-300">MQL4 to MQL5 Opcode Mapping</label>
            <Switch data-testid="switch-opcode-mapping" />
          </div>
          <div className="flex items-center justify-between">
            <label className="font-mono text-xs text-gray-300">Extract Hardcoded API Keys</label>
            <Switch data-testid="switch-extract-keys" />
          </div>
          <div className="flex items-center justify-between">
            <label className="font-mono text-xs text-gray-300">String Decryption (AES/XOR)</label>
            <Switch defaultChecked data-testid="switch-string-decryption" />
          </div>
          <div className="flex items-center justify-between">
            <label className="font-mono text-xs text-gray-300">Generate Control Flow Graph</label>
            <Switch data-testid="switch-cfg-gen" />
          </div>
          <div className="flex items-center justify-between">
            <label className="font-mono text-xs text-gray-300">Deep Bytecode Analysis</label>
            <Switch defaultChecked data-testid="switch-deep-analysis" />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <h2 className="text-green-500 text-xs tracking-widest font-sans font-semibold">TARGET ARCHITECTURE</h2>
        <Select defaultValue="x64">
          <SelectTrigger className="w-full h-8 text-xs font-mono bg-black border-[#1e2433] text-gray-300" data-testid="select-arch">
            <SelectValue placeholder="Select Architecture" />
          </SelectTrigger>
          <SelectContent className="bg-black border-[#1e2433] text-gray-300 font-mono text-xs">
            <SelectItem value="x86" data-testid="option-x86">x86</SelectItem>
            <SelectItem value="x64" data-testid="option-x64">x64</SelectItem>
            <SelectItem value="mt4-1353" data-testid="option-mt4-1353">MT4 Build 1353+</SelectItem>
            <SelectItem value="mt5-3000" data-testid="option-mt5-3000">MT5 Build 3000+</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        <h2 className="text-green-500 text-xs tracking-widest font-sans font-semibold">ANALYSIS DEPTH</h2>
        <div className="px-1">
          <Slider defaultValue={[7]} max={10} min={1} step={1} className="w-full" data-testid="slider-analysis-depth" />
        </div>
      </div>

      <div className="mt-auto pt-4">
        <div className="border border-gray-800 rounded p-2 text-xs font-mono bg-[#0c0e15]">
          <div className="text-gray-400 mb-1">Session Stats:</div>
          <div className="text-gray-300">Files Loaded: 3</div>
          <div className="text-gray-300">Functions: 847</div>
          <div className="text-gray-300">Strings: 4208</div>
          <div className="text-red-400 mt-1">Complexity: HIGH</div>
        </div>
      </div>
    </div>
  );
}
