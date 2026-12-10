"use client";
import { ImagePlus, Loader2, X } from "lucide-react";
import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

/** Redimensiona no navegador e converte para JPG (ou PNG, para logos transparentes) — formatos que o PDF aceita. */
async function prepare(file: File, maxSize: number): Promise<{ blob: Blob; ext: string }> {
  const keepPng = file.type === "image/png";
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d")!;
  if (!keepPng) {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const type = keepPng ? "image/png" : "image/jpeg";
  const blob = await new Promise<Blob>((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(new Error("Falha ao processar imagem"))), type, 0.85),
  );
  return { blob, ext: keepPng ? "png" : "jpg" };
}

export function ImageField({
  companyId,
  value,
  onChange,
  label = "Imagem",
  aspect = "aspect-video",
  maxSize = 1600,
  compact = false,
}: {
  companyId: string;
  value: string | null;
  onChange: (url: string | null) => void;
  label?: string;
  aspect?: string;
  maxSize?: number;
  compact?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onFile(file: File) {
    setBusy(true);
    setErr(null);
    try {
      const { blob, ext } = await prepare(file, maxSize);
      const path = `${companyId}/${crypto.randomUUID()}.${ext}`;
      const supabase = createClient();
      const { error } = await supabase.storage.from("welkit-media").upload(path, blob, { contentType: blob.type, upsert: false });
      if (error) throw error;
      onChange(supabase.storage.from("welkit-media").getPublicUrl(path).data.publicUrl);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Não foi possível enviar a imagem");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {label && <span className="label">{label}</span>}
      <div
        className={`group relative overflow-hidden rounded-xl border border-dashed border-ink/20 bg-sand/60 ${compact ? "h-24 w-24" : aspect}`}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="flex h-full w-full flex-col items-center justify-center gap-1 text-xs text-ink/50 hover:text-ink"
          >
            {busy ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
            {!compact && <span>{busy ? "Enviando…" : "Enviar imagem"}</span>}
          </button>
        )}
        {value && (
          <div className="absolute inset-x-0 bottom-0 flex justify-end gap-1 bg-gradient-to-t from-black/50 p-1.5 opacity-0 transition group-hover:opacity-100">
            <button type="button" onClick={() => input.current?.click()} className="rounded-md bg-white/90 px-2 py-1 text-[11px] font-semibold">
              Trocar
            </button>
            <button type="button" onClick={() => onChange(null)} className="rounded-md bg-white/90 p-1" aria-label="Remover">
              <X className="size-3.5" />
            </button>
          </div>
        )}
      </div>
      {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}
