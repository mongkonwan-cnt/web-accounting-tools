"use client";

import { useState } from "react";
import { Calculator } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type VatMode = "exclusive" | "inclusive";

const VAT_RATE = 7;

export default function VatCalculatorPage() {
  const [amount, setAmount] = useState("");
  const [mode, setMode] = useState<VatMode>("exclusive");
  const [result, setResult] = useState<{
    baseAmount: number;
    vatAmount: number;
    totalAmount: number;
  } | null>(null);

  function calculate() {
    const parsed = parseFloat(amount.replace(/,/g, ""));
    if (isNaN(parsed) || parsed <= 0) return;

    if (mode === "exclusive") {
      const vatAmount = (parsed * VAT_RATE) / 100;
      setResult({
        baseAmount: parsed,
        vatAmount,
        totalAmount: parsed + vatAmount,
      });
    } else {
      const baseAmount = (parsed * 100) / (100 + VAT_RATE);
      const vatAmount = parsed - baseAmount;
      setResult({
        baseAmount,
        vatAmount,
        totalAmount: parsed,
      });
    }
  }

  function clearAll() {
    setAmount("");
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
          <Calculator className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold leading-none">VAT Calculator</h1>
          <p className="text-sm text-muted-foreground mt-1">Calculate VAT at {VAT_RATE}%</p>
        </div>
        <Badge variant="secondary" className="ml-auto">
          VAT {VAT_RATE}%
        </Badge>
      </div>

      {/* Mode toggle */}
      <div className="flex gap-2">
        <Button
          variant={mode === "exclusive" ? "default" : "outline"}
          size="sm"
          onClick={() => { setMode("exclusive"); setResult(null); }}
        >
          Exclusive (+ VAT)
        </Button>
        <Button
          variant={mode === "inclusive" ? "default" : "outline"}
          size="sm"
          onClick={() => { setMode("inclusive"); setResult(null); }}
        >
          Inclusive (incl. VAT)
        </Button>
      </div>

      {/* Input */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium">
          {mode === "exclusive" ? "Amount before VAT (THB)" : "Total amount incl. VAT (THB)"}
        </label>
        <div className="flex gap-2">
          <Input
            type="number"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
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
            <span className="text-sm text-muted-foreground">Base Amount</span>
            <span className="text-sm font-medium tabular-nums">
              ฿ {formatNumber(result.baseAmount)}
            </span>
          </div>
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-sm text-muted-foreground">VAT ({VAT_RATE}%)</span>
            <span className="text-sm font-medium tabular-nums text-amber-600 dark:text-amber-400">
              ฿ {formatNumber(result.vatAmount)}
            </span>
          </div>
          <div className="flex items-center justify-between px-4 py-3 bg-muted/40 rounded-b-lg">
            <span className="text-sm font-semibold">Total Amount</span>
            <span className="text-base font-bold tabular-nums">
              ฿ {formatNumber(result.totalAmount)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
