import {
  Home,
  FileText,
  GitMerge,
  Scissors,
  ArrowUpDown,
  PackageOpen,
  Sheet,
  Search,
  BookOpen,
  Eraser,
  Languages,
  Table,
  FileSearch,
  Calculator,
  Percent,
  CalendarClock,
  DollarSign,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type NavItem = {
  title: string;
  url: string;
  icon: LucideIcon;
};

export type NavSection = {
  label: string;
  items: NavItem[];
};

export const navSections: NavSection[] = [
  {
    label: "General",
    items: [
      { title: "Home", url: "/", icon: Home },
    ],
  },
  {
    label: "PDF Tools",
    items: [
      { title: "Merge PDF", url: "/tools/pdf-merge", icon: GitMerge },
      { title: "Split PDF", url: "/tools/pdf-split", icon: Scissors },
      { title: "Reorder PDF", url: "/tools/pdf-reorder", icon: ArrowUpDown },
      { title: "Compress PDF", url: "/tools/pdf-compress", icon: PackageOpen },
    ],
  },
  {
    label: "Excel Tools",
    items: [
      { title: "Excel to PDF", url: "/tools/excel-to-pdf", icon: Sheet },
      { title: "Formula Finder", url: "/tools/formula-finder", icon: Search },
      { title: "Formula Explainer", url: "/tools/formula-explainer", icon: BookOpen },
      { title: "CSV/XLSX Cleaner", url: "/tools/csv-cleaner", icon: Eraser },
    ],
  },
  {
    label: "Document AI",
    items: [
      { title: "Translate File", url: "/tools/translate-file", icon: Languages },
      { title: "Extract Table from PDF", url: "/tools/extract-table", icon: Table },
      { title: "Summarize Invoice/Report", url: "/tools/summarize-doc", icon: FileSearch },
    ],
  },
  {
    label: "Accounting Helpers",
    items: [
      { title: "VAT Calculator", url: "/tools/vat-calculator", icon: Calculator },
      { title: "Withholding Tax Helper", url: "/tools/wht-helper", icon: Percent },
      { title: "Date/Number Formatter", url: "/tools/date-number-formatter", icon: CalendarClock },
      { title: "Currency Text Converter", url: "/tools/currency-text", icon: DollarSign },
    ],
  },
];
