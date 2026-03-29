"use client";

import { useState } from "react";
import { Percent } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type WhtRateOption = {
  label: string;
  rate: number;
  description: string;
};

const WHT_RATE_OPTIONS: WhtRateOption[] = [
  { label: "1%", rate: 1, description: "Transportation / freight" },
  { label: "1.5%", rate: 1.5, description: "Service fees (juristic person)" },
  { label: "2%", rate: 2, description: "Advertising / rental of property" },
  { label: "3%", rate: 3, description: "Service fees (general)" },
  { label: "5%", rate: 5, description: "Rent of land / building" },
  { label: "10%", rate: 10, description: "Dividends / professional fees" },
  { label: "15%", rate: 15, description: "Interest / royalties" },
];

type WhtResult = {
  grossAmount: number;
  whtAmount: number;
  netPayable: number;
  rate: number;
};

export default function WhtHelperPage() {
  const [grossAmount, setGrossAmount] = useState("");
  const [selectedRate, setSelectedRate] = useState<WhtRateOption>(WHT_RATE_OPTIONS[2]);
  const [result, setResult] = useState<WhtResult | null>(null);

  function calculate() {
    const parsed = parseFloat(grossAmount.replace(/,/g, ""));
    if (isNaN(parsed) || parsed <= 0) return;

    const whtAmount = (parsed * selectedRate.rate) / 100;
    setResult({
      grossAmount: parsed,
      whtAmount,
      netPayable: parsed - whtAmount,
      rate: selectedRate.rate,
    });
  }

  function clearAll() {
    setGrossAmount("");
    setResult(null);
  }

  function formatNumber(value: number) {
    return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  return (
    <div className="flex flex-col gap-6 max-w-lg">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-muted">
          <Percent className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold leading-none">Withholding Tax Helper</h1>
          <p className="text-sm text-muted-foreground mt-1">คำนวณภาษีหัก ณ ที่จ่าย (ภงด.)</p>
        </div>
        <Badge variant="secondary" className="ml-auto">
          WHT {selectedRate.rate}%
        </Badge>
      </div>

      {/* Rate selector */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium">WHT Rate</label>
        <div className="grid grid-cols-2 gap-2">
          {WHT_RATE_OPTIONS.map((option) => (
            <button
              key={option.rate}
              onClick={() => { setSelectedRate(option); setResult(null); }}
              className={`flex flex-col items-start rounded-lg border px-3 py-2.5 text-left transition-colors ${
                selectedRate.rate === option.rate
                  ? "border-primary bg-primary/5 text-primary"
                  : "border-border hover:bg-muted/50"
              }`}
            >
              <span className="text-sm font-semibold">{option.label}</span>
              <span className="text-xs text-muted-foreground mt-0.5 leading-tight">
                {option.description}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Amount input */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium">Gross Amount (THB)</label>
        <div className="flex gap-2">
          <Input
            type="number"
            placeholder="0.00"
            value={grossAmount}
            onChange={(e) => setGrossAmount(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && calculate()}
            className="flex-1"
          />
          <Button onClick={calculate}>Calculate</Button>
          <Button variant="outline" onClick={clearAll}>Clear</Button>
        </div>
      </div>

      {/* Result */}
      {result && (
        <div className="rounded-lg border divide-y">
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-sm text-muted-foreground">Gross Amount</span>
            <span className="text-sm font-medium tabular-nums">
              ฿ {formatNumber(result.grossAmount)}
            </span>
          </div>
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-sm text-muted-foreground">
              WHT ({result.rate}%) — หัก ณ ที่จ่าย
            </span>
            <span className="text-sm font-medium tabular-nums text-red-600 dark:text-red-400">
              − ฿ {formatNumber(result.whtAmount)}
            </span>
          </div>
          <div className="flex items-center justify-between px-4 py-3 bg-muted/40 rounded-b-lg">
            <span className="text-sm font-semibold">Net Payable</span>
            <span className="text-base font-bold tabular-nums">
              ฿ {formatNumber(result.netPayable)}
            </span>
          </div>
        </div>
      )}

      {/* Reference note */}
      <p className="text-xs text-muted-foreground">
        อ้างอิง: อัตราภาษีหัก ณ ที่จ่ายตามประมวลรัษฎากร มาตรา 3 เตรส, 50, 69 ทวิ
      </p>
    </div>
  );
}
