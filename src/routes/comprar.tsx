import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Check, Copy } from "lucide-react";
import { EVENT, addOrder, money, rrppName, ticketById } from "@/lib/queen";
import { pingWa } from "@/lib/wa-client";

export const Route = createFileRoute("/comprar")({
  validateSearch: (search: Record<string, unknown>) => ({
    tipo: typeof search.tipo === "string" ? search.tipo : "general",
    rrpp: typeof search.rrpp === "string" ? search.rrpp : "CASA",
  }),
  component: Comprar,
});

function Comprar() {
  const { tipo, rrpp } = Route.useSearch();
  const ticket = ticketById(tipo);
  const seller = rrppName(rrpp);
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [qty, setQty] = useState(1);
  const [name, setName] = useState("");
  const [dni, setDni] = useState("");
  const [phone, setPhone] = useState("");
  const [terms, setTerms] = useState(false);
  const [ref, setRef] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [copied, setCopied] = useState("");
  const [error, setError] = useState("");

  const total = ticket.price * qty;
  const dniOk = /^\d{7,8}$/.test(dni);
  const phoneOk = phone.replace(/\D/g, "").length >= 10;
  const formOk = name.trim().length >= 3 && dniOk && phoneOk && terms;

  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      setTimeout(() => setCopied(""), 1600);
    } catch {
      setCopied("");
      setError("No se pudo copiar. Seleccioná el alias a mano.");
    }
  }

  function onFile(f: File | null) {
    setError("");
    if (!f) {
      setFile(null);
      return;
    }
    const okType = /image\/(jpeg|png|webp)|application\/pdf/.test(f.type);
    if (!okType || f.size > 5 * 1024 * 1024) {
      setFile(null);
      setError("Subí JPG, PNG o PDF de menos de 5 MB.");
      return;
    }
    setFile(f);
  }

  function submit() {
    if (!file) {
      setError("Falta el comprobante.");
      return;
    }
    const order = addOrder({
      rrpp: seller.code,
      ticketId: ticket.id,
      qty,
      unitPrice: ticket.price,
      name: name.trim(),
      dni,
      phone: phone.replace(/\D/g, ""),
      ref: ref.trim(),
      receiptLabel: file.name,
    });
    void pingWa(order, "recibido");
    navigate({ to: "/orden/$id", params: { id: order.id } });
  }

  return (
    <main className="px-5 pb-28 pt-5">
      <button
        type="button"
        className="inline-flex h-11 items-center gap-2 text-sm text-muted"
        onClick={() => (step === 2 ? setStep(1) : history.back())}
      >
        <ArrowLeft className="size-4" aria-hidden />
        Volver
      </button>
      <h1 className="mt-2 font-display text-3xl font-bold">{ticket.name}</h1>
      <p className="text-sm text-muted">
        Vendido por {seller.name} · {money(ticket.price)} c/u
      </p>

      {step === 1 ? (
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between rounded-2xl border border-border bg-surface px-4 py-3">
            <span>Cantidad</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="size-11 rounded-xl border border-border text-lg"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Menos"
              >
                −
              </button>
              <span className="w-6 text-center font-display text-xl">{qty}</span>
              <button
                type="button"
                className="size-11 rounded-xl border border-border text-lg"
                onClick={() => setQty((q) => Math.min(6, q + 1))}
                aria-label="Más"
              >
                +
              </button>
            </div>
          </div>
          <Field label="Nombre y apellido" value={name} onChange={setName} autoComplete="name" />
          <Field
            label="DNI"
            value={dni}
            onChange={(v) => setDni(v.replace(/\D/g, "").slice(0, 8))}
            inputMode="numeric"
            hint={dni && !dniOk ? "7 u 8 números" : undefined}
          />
          <Field
            label="WhatsApp"
            value={phone}
            onChange={setPhone}
            inputMode="tel"
            autoComplete="tel"
            prefix="+54"
          />
          <label className="flex items-start gap-3 text-sm text-muted">
            <input
              type="checkbox"
              checked={terms}
              onChange={(e) => setTerms(e.target.checked)}
              className="mt-1 size-5 accent-[var(--color-primary)]"
            />
            Acepto que la entrada no se reembolsa si el comprobante no coincide con el monto.
          </label>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          <div className="rounded-2xl border border-border bg-surface p-4 text-sm">
            <p>
              {qty} × {ticket.name}
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-primary">{money(total)}</p>
            <p className="mt-1 text-muted">Vendido por {seller.name}</p>
          </div>
          <div className="rounded-2xl border border-primary bg-surface p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-muted">Alias</p>
            <p className="mt-1 font-display text-3xl font-bold">{EVENT.alias}</p>
            <button
              type="button"
              className="mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-primary-ink"
              onClick={() => copy(EVENT.alias, "Alias")}
            >
              {copied === "Alias" ? <Check className="size-4" /> : <Copy className="size-4" />}
              {copied === "Alias" ? "Alias copiado" : "Copiar alias"}
            </button>
            <p className="mt-4 text-xs text-muted">CBU {EVENT.cbu}</p>
            <button
              type="button"
              className="mt-2 text-sm text-primary"
              onClick={() => copy(EVENT.cbu, "CBU")}
            >
              {copied === "CBU" ? "CBU copiado" : "Copiar CBU"}
            </button>
            <p className="mt-3 text-sm">
              Transferí exacto {money(total)}. No redondees.
            </p>
          </div>
          <label className="block rounded-2xl border border-dashed border-border bg-surface p-4 text-center">
            <span className="text-sm">{file ? file.name : "Subir comprobante (foto o PDF)"}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              className="mt-3 block w-full text-sm text-muted"
              onChange={(e) => onFile(e.target.files?.[0] ?? null)}
            />
          </label>
          <Field label="Nº de operación (opcional)" value={ref} onChange={setRef} />
          {error ? <p className="text-sm text-danger">{error}</p> : null}
        </div>
      )}

      <div className="fixed inset-x-0 bottom-0 mx-auto max-w-lg bg-bg/95 px-5 py-4 backdrop-blur">
        {step === 1 ? (
          <button
            type="button"
            disabled={!formOk}
            className="h-12 w-full rounded-xl bg-primary font-semibold text-primary-ink disabled:opacity-40"
            onClick={() => setStep(2)}
          >
            Continuar al pago · {money(total)}
          </button>
        ) : (
          <button
            type="button"
            disabled={!file}
            className="h-12 w-full rounded-xl bg-primary font-semibold text-primary-ink disabled:opacity-40"
            onClick={submit}
          >
            Enviar comprobante
          </button>
        )}
      </div>
    </main>
  );
}

function Field({
  label,
  value,
  onChange,
  hint,
  prefix,
  inputMode,
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  prefix?: string;
  inputMode?: "numeric" | "tel" | "text";
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm text-muted">{label}</span>
      <span className="mt-1 flex h-12 items-center rounded-xl border border-border bg-surface px-3">
        {prefix ? <span className="mr-2 text-muted">{prefix}</span> : null}
        <input
          value={value}
          inputMode={inputMode}
          autoComplete={autoComplete}
          onChange={(e) => onChange(e.target.value)}
          className="h-full w-full bg-transparent outline-none"
        />
      </span>
      {hint ? <span className="mt-1 block text-xs text-danger">{hint}</span> : null}
    </label>
  );
}
