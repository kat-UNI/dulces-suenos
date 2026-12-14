import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPEN(value: number | string) {
  const n = typeof value === "string" ? Number(value) : value;
  return new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" }).format(n);
}

export function slugify(input: string) {
  return input.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export const ORDER_STATUS_LABELS: Record<string, string> = {
  pending_payment: "Pendiente de pago",
  paid: "Pagado",
  packed: "Empacado",
  shipped: "Enviado",
  delivered: "Entregado",
  cancelled: "Cancelado",
};

export type ShippingAddressLike = {
  line1?: string | null;
  district?: string | null;
  city?: string | null;
  reference?: string | null;
};

function cleanPart(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export function parseShippingAddress(address: unknown): ShippingAddressLike | null {
  if (!address) return null;
  if (typeof address === "string") {
    const text = address.trim();
    if (!text) return null;
    if (text.startsWith("{")) {
      try {
        return parseShippingAddress(JSON.parse(text));
      } catch {
        return { line1: text };
      }
    }
    return { line1: text };
  }
  if (typeof address === "object") {
    const record = address as Record<string, unknown>;
    const parsed: ShippingAddressLike = {
      line1: cleanPart(record.line1),
      district: cleanPart(record.district),
      city: cleanPart(record.city),
      reference: cleanPart(record.reference),
    };
    return parsed.line1 || parsed.district || parsed.city || parsed.reference ? parsed : null;
  }
  return null;
}

export function shippingAddressLines(address: unknown): string[] {
  const parsed = parseShippingAddress(address);
  if (!parsed) return ["Sin dirección registrada"];
  const districtCity = [parsed.district, parsed.city].filter(Boolean).join(", ");
  const lines = [parsed.line1, districtCity].filter(Boolean) as string[];
  if (parsed.reference) lines.push(`Ref.: ${parsed.reference}`);
  return lines.length ? lines : ["Sin dirección registrada"];
}

export function formatShippingAddress(address: unknown): string {
  return shippingAddressLines(address).join(" · ");
}
