import { ReactNode } from "react";

export function Button({
  children,
  variant = "solid",
  type = "button",
  onClick,
  disabled = false
}: {
  children: ReactNode;
  variant?: "solid" | "ghost" | "outline";
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
}) {
  const styles =
    variant === "solid"
      ? "bg-[#0D2131] text-white hover:bg-[#132f45]"
      : variant === "outline"
        ? "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
        : "bg-transparent text-slate-700 hover:bg-slate-100";

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium transition ${styles} disabled:cursor-not-allowed disabled:opacity-60`}
    >
      {children}
    </button>
  );
}

export function Input({
  value,
  onChange,
  placeholder,
  type = "text"
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <input
      value={value}
      type={type}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm outline-none ring-0 transition focus:border-[#0D2131]"
    />
  );
}

export function Select({
  value,
  onChange,
  options
}: {
  value: string;
  onChange: (value: string) => void;
  options: Array<{ label: string; value: string }>;
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm outline-none focus:border-[#0D2131]"
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export function Pill({
  children,
  tone = "neutral"
}: {
  children: ReactNode;
  tone?: "neutral" | "success" | "warning" | "danger" | "brand";
}) {
  const tones = {
    neutral: "bg-slate-100 text-slate-700",
    success: "bg-emerald-100 text-emerald-700",
    warning: "bg-amber-100 text-amber-700",
    danger: "bg-rose-100 text-rose-700",
    brand: "bg-[#D1F43b] text-[#0D2131]"
  };

  return <span className={`rounded-full px-3 py-1 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

export function TableFrame({ title, subtitle, search, onSearchChange, children, footer }: {
  title?: string;
  subtitle?: string;
  search: string;
  onSearchChange: (value: string) => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="space-y-4">
      {title || subtitle ? (
        <div>
          {title ? <div className="text-lg font-semibold text-slate-900">{title}</div> : null}
          {subtitle ? <div className="mt-1 text-sm text-slate-500">{subtitle}</div> : null}
        </div>
      ) : null}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5">
        <Input value={search} onChange={onSearchChange} placeholder="Search..." />
        {children}
        {footer ? <div className="pt-2">{footer}</div> : null}
      </div>
    </div>
  );
}

export function Pagination({ page, totalPages, onPageChange }: {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="text-sm text-slate-500">
        Page {page} of {totalPages}
      </div>
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => onPageChange(Math.max(page - 1, 1))}>
          Previous
        </Button>
        <Button variant="outline" onClick={() => onPageChange(Math.min(page + 1, totalPages))}>
          Next
        </Button>
      </div>
    </div>
  );
}
