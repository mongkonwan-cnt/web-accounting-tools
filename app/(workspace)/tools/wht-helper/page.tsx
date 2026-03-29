"use client";

import { useState } from "react";
import { Percent } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// ─── Constants ───────────────────────────────────────────────────────────────

const VAT_RATE = 7;

type WhtRateOption = {
  label: string;
  rate: number;
  description: string;
};

const WHT_RATE_OPTIONS: WhtRateOption[] = [
  { label: "1%", rate: 1, description: "ขนส่ง / freight" },
  { label: "1.5%", rate: 1.5, description: "ค่าบริการ (นิติบุคคล)" },
  { label: "2%", rate: 2, description: "โฆษณา / เช่าทรัพย์สิน" },
  { label: "3%", rate: 3, description: "ค่าบริการทั่วไป" },
  { label: "5%", rate: 5, description: "เช่าที่ดิน / อาคาร" },
  { label: "10%", rate: 10, description: "เงินปันผล / วิชาชีพ" },
  { label: "15%", rate: 15, description: "ดอกเบี้ย / ค่าลิขสิทธิ์" },
];

// ─── Types ────────────────────────────────────────────────────────────────────

type PageMode = "vat" | "wht" | "invoice";
type VatInputMode = "exclusive" | "inclusive";

type VatResult = {
  baseAmount: number;
  vatAmount: number;
  totalAmount: number;
};

type WhtResult = {
  taxBase: number;
  whtAmount: number;
  netPayable: number;
  rate: number;
};

type InvoiceResult = {
  baseAmount: number;
  vatAmount: number;
  invoiceTotal: number;
  whtAmount: number;
  actualPayable: number;
  vatRate: number;
  whtRate: number;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatNumber(value: number) {
  return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function parseAmount(raw: string): number {
  return parseFloat(raw.replace(/,/g, ""));
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function WhtRateSelector({
  selectedRate,
  onSelect,
}: {
  selectedRate: WhtRateOption;
  onSelect: (option: WhtRateOption) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium">อัตราหัก ณ ที่จ่าย</label>
      <div className="grid grid-cols-2 gap-2">
        {WHT_RATE_OPTIONS.map((option) => (
          <button
            key={option.rate}
            onClick={() => onSelect(option)}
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
  );
}

function ResultRow({
  label,
  value,
  valueClassName = "",
  highlight = false,
}: {
  label: string;
  value: string;
  valueClassName?: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between px-4 py-3 ${
        highlight ? "bg-muted/40" : ""
      }`}
    >
      <span className={highlight ? "text-sm font-semibold" : "text-sm text-muted-foreground"}>
        {label}
      </span>
      <span className={`tabular-nums ${highlight ? "text-base font-bold" : `text-sm font-medium ${valueClassName}`}`}>
        {value}
      </span>
    </div>
  );
}

// ─── VAT Mode ────────────────────────────────────────────────────────────────

function VatMode() {
  const [amount, setAmount] = useState("");
  const [inputMode, setInputMode] = useState<VatInputMode>("exclusive");
  const [result, setResult] = useState<VatResult | null>(null);

  function calculate() {
    const parsed = parseAmount(amount);
    if (isNaN(parsed) || parsed <= 0) return;

    if (inputMode === "exclusive") {
      const vatAmount = (parsed * VAT_RATE) / 100;
      setResult({ baseAmount: parsed, vatAmount, totalAmount: parsed + vatAmount });
    } else {
      const baseAmount = (parsed * 100) / (100 + VAT_RATE);
      const vatAmount = parsed - baseAmount;
      setResult({ baseAmount, vatAmount, totalAmount: parsed });
    }
  }

  function clearAll() {
    setAmount("");
    setResult(null);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex gap-2">
        <Button
          size="sm"
          variant={inputMode === "exclusive" ? "default" : "outline"}
          onClick={() => { setInputMode("exclusive"); setResult(null); }}
        >
          กรอกราคาก่อน VAT
        </Button>
        <Button
          size="sm"
          variant={inputMode === "inclusive" ? "default" : "outline"}
          onClick={() => { setInputMode("inclusive"); setResult(null); }}
        >
          กรอกราคารวม VAT
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium">
          {inputMode === "exclusive" ? "ราคาก่อน VAT (THB)" : "ราคารวม VAT แล้ว (THB)"}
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
          <Button onClick={calculate}>คำนวณ</Button>
          <Button variant="outline" onClick={clearAll}>ล้าง</Button>
        </div>
      </div>

      {result && (
        <div className="rounded-lg border divide-y">
          <ResultRow label="ราคาก่อน VAT" value={`฿ ${formatNumber(result.baseAmount)}`} />
          <ResultRow
            label={`VAT ${VAT_RATE}%`}
            value={`฿ ${formatNumber(result.vatAmount)}`}
            valueClassName="text-amber-600 dark:text-amber-400"
          />
          <ResultRow
            label="รวมทั้งสิ้น"
            value={`฿ ${formatNumber(result.totalAmount)}`}
            highlight
          />
        </div>
      )}
    </div>
  );
}

// ─── WHT-only Mode ────────────────────────────────────────────────────────────

function WhtOnlyMode() {
  const [taxBase, setTaxBase] = useState("");
  const [selectedRate, setSelectedRate] = useState<WhtRateOption>(WHT_RATE_OPTIONS[3]);
  const [result, setResult] = useState<WhtResult | null>(null);

  function calculate() {
    const parsed = parseAmount(taxBase);
    if (isNaN(parsed) || parsed <= 0) return;

    const whtAmount = (parsed * selectedRate.rate) / 100;
    setResult({ taxBase: parsed, whtAmount, netPayable: parsed - whtAmount, rate: selectedRate.rate });
  }

  function clearAll() {
    setTaxBase("");
    setResult(null);
  }

  return (
    <div className="flex flex-col gap-5">
      <WhtRateSelector
        selectedRate={selectedRate}
        onSelect={(option) => { setSelectedRate(option); setResult(null); }}
      />

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium">ฐานภาษี / ยอดที่จ่าย (THB)</label>
        <div className="flex gap-2">
          <Input
            type="number"
            placeholder="0.00"
            value={taxBase}
            onChange={(e) => setTaxBase(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && calculate()}
            className="flex-1"
          />
          <Button onClick={calculate}>คำนวณ</Button>
          <Button variant="outline" onClick={clearAll}>ล้าง</Button>
        </div>
      </div>

      {result && (
        <div className="rounded-lg border divide-y">
          <ResultRow label="ฐานภาษี" value={`฿ ${formatNumber(result.taxBase)}`} />
          <ResultRow
            label={`หัก ณ ที่จ่าย ${result.rate}%`}
            value={`− ฿ ${formatNumber(result.whtAmount)}`}
            valueClassName="text-red-600 dark:text-red-400"
          />
          <ResultRow
            label="เงินที่ได้รับจริง"
            value={`฿ ${formatNumber(result.netPayable)}`}
            highlight
          />
        </div>
      )}
    </div>
  );
}

// ─── Invoice Settlement Mode ──────────────────────────────────────────────────

function InvoiceSettlementMode() {
  const [workValue, setWorkValue] = useState("");
  const [includeVat, setIncludeVat] = useState(true);
  const [selectedRate, setSelectedRate] = useState<WhtRateOption>(WHT_RATE_OPTIONS[3]);
  const [result, setResult] = useState<InvoiceResult | null>(null);

  function calculate() {
    const parsed = parseAmount(workValue);
    if (isNaN(parsed) || parsed <= 0) return;

    const vatAmount = includeVat ? (parsed * VAT_RATE) / 100 : 0;
    const invoiceTotal = parsed + vatAmount;
    const whtAmount = (parsed * selectedRate.rate) / 100;
    const actualPayable = invoiceTotal - whtAmount;

    setResult({
      baseAmount: parsed,
      vatAmount,
      invoiceTotal,
      whtAmount,
      actualPayable,
      vatRate: VAT_RATE,
      whtRate: selectedRate.rate,
    });
  }

  function clearAll() {
    setWorkValue("");
    setResult(null);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium">มูลค่างาน / ค่าบริการ (THB)</label>
        <Input
          type="number"
          placeholder="0.00"
          value={workValue}
          onChange={(e) => setWorkValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && calculate()}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium">VAT</label>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={includeVat ? "default" : "outline"}
            onClick={() => { setIncludeVat(true); setResult(null); }}
          >
            มี VAT {VAT_RATE}%
          </Button>
          <Button
            size="sm"
            variant={!includeVat ? "default" : "outline"}
            onClick={() => { setIncludeVat(false); setResult(null); }}
          >
            ไม่มี VAT
          </Button>
        </div>
      </div>

      <WhtRateSelector
        selectedRate={selectedRate}
        onSelect={(option) => { setSelectedRate(option); setResult(null); }}
      />

      <div className="flex gap-2">
        <Button onClick={calculate} className="flex-1">คำนวณ</Button>
        <Button variant="outline" onClick={clearAll}>ล้าง</Button>
      </div>

      {result && (
        <div className="rounded-lg border divide-y">
          <ResultRow label="มูลค่างาน (ก่อน VAT)" value={`฿ ${formatNumber(result.baseAmount)}`} />
          {result.vatAmount > 0 && (
            <ResultRow
              label={`VAT ${result.vatRate}%`}
              value={`฿ ${formatNumber(result.vatAmount)}`}
              valueClassName="text-amber-600 dark:text-amber-400"
            />
          )}
          <ResultRow label="รวมตามบิล (Invoice Total)" value={`฿ ${formatNumber(result.invoiceTotal)}`} />
          <ResultRow
            label={`หัก ณ ที่จ่าย ${result.whtRate}%`}
            value={`− ฿ ${formatNumber(result.whtAmount)}`}
            valueClassName="text-red-600 dark:text-red-400"
          />
          <ResultRow
            label="เงินที่โอนจ่ายจริง"
            value={`฿ ${formatNumber(result.actualPayable)}`}
            highlight
          />
        </div>
      )}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const PAGE_MODES: { mode: PageMode; label: string; description: string }[] = [
  { mode: "vat", label: "VAT Calculator", description: "ถอด / บวก VAT" },
  { mode: "wht", label: "WHT Only", description: "หัก ณ ที่จ่ายอย่างเดียว" },
  { mode: "invoice", label: "Invoice Settlement", description: "สรุปยอดครบวงจร" },
];

export default function WhtHelperPage() {
  const [activeMode, setActiveMode] = useState<PageMode>("invoice");

  return (
    <div className="flex flex-col gap-6 max-w-lg">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-muted">
          <Percent className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold leading-none">Tax & Invoice Helper</h1>
          <p className="text-sm text-muted-foreground mt-1">VAT · ภาษีหัก ณ ที่จ่าย · สรุปบิล</p>
        </div>
      </div>

      {/* Mode tabs */}
      <div className="grid grid-cols-3 gap-2">
        {PAGE_MODES.map(({ mode, label, description }) => (
          <button
            key={mode}
            onClick={() => setActiveMode(mode)}
            className={`flex flex-col items-start rounded-lg border px-3 py-2.5 text-left transition-colors ${
              activeMode === mode
                ? "border-primary bg-primary/5 text-primary"
                : "border-border hover:bg-muted/50"
            }`}
          >
            <span className="text-sm font-semibold">{label}</span>
            <span className="text-xs text-muted-foreground mt-0.5 leading-tight">{description}</span>
          </button>
        ))}
      </div>

      <div className="rounded-lg border p-4">
        {activeMode === "vat" && <VatMode />}
        {activeMode === "wht" && <WhtOnlyMode />}
        {activeMode === "invoice" && <InvoiceSettlementMode />}
      </div>

      <p className="text-xs text-muted-foreground">
        อ้างอิง: ประมวลรัษฎากร มาตรา 3 เตรส, 50, 69 ทวิ · VAT {VAT_RATE}%
      </p>
    </div>
  );
}
