"use server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { products, productVariants, productImages, orders, suppliers, purchaseOrders, purchaseOrderItems, campaigns, supportTickets, users, babies } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { productSchema, variantSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";
import { Resend } from "resend";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== "admin") throw new Error("No autorizado");
  return session;
}

export async function upsertProductAction(_: any, formData: FormData) {
  try {
    await requireAdmin();
    const raw = Object.fromEntries(formData.entries());
    const parsed = productSchema.safeParse(raw);
    if (!parsed.success) return { error: parsed.error.errors[0].message };
    const id = String(formData.get("id") || "");
    const data = {
      name: parsed.data.name, slug: slugify(parsed.data.name), categoryId: parsed.data.categoryId,
      description: parsed.data.description, brand: parsed.data.brand || null, material: parsed.data.material || null,
      ageRange: parsed.data.ageRange || null, basePrice: String(parsed.data.basePrice),
      featured: formData.get("featured") === "on", isActive: formData.get("isActive") !== "off",
      updatedAt: new Date(),
    };
    if (id) {
      await db.update(products).set(data).where(eq(products.id, id));
    } else {
      const [p] = await db.insert(products).values(data).returning();
      // default image
      const img = String(formData.get("imageUrl") || "");
      if (img) await db.insert(productImages).values({ productId: p.id, url: img, alt: p.name, sortOrder: 0 });
    }
    revalidatePath("/admin/productos"); revalidatePath("/catalogo"); revalidatePath("/");
    return { ok: true };
  } catch (e: any) { return { error: e.message }; }
}

export async function deleteProductAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  await db.delete(products).where(eq(products.id, id));
  revalidatePath("/admin/productos"); revalidatePath("/catalogo");
}

export async function addVariantAction(_: any, formData: FormData) {
  try {
    await requireAdmin();
    const raw = Object.fromEntries(formData.entries());
    const parsed = variantSchema.safeParse(raw);
    if (!parsed.success) return { error: parsed.error.errors[0].message };
    await db.insert(productVariants).values({
      productId: parsed.data.productId, sku: parsed.data.sku, size: parsed.data.size || "Única",
      color: parsed.data.color || "Único", colorHex: parsed.data.colorHex || "#E8E8E8",
      price: String(parsed.data.price), stock: parsed.data.stock, minStock: parsed.data.minStock,
    });
    revalidatePath("/admin/productos"); revalidatePath("/admin/inventario");
    return { ok: true };
  } catch (e: any) { return { error: e.message }; }
}

export async function updateStockAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const stock = Number(formData.get("stock"));
  const minStock = Number(formData.get("minStock"));
  await db.update(productVariants).set({ stock, minStock }).where(eq(productVariants.id, id));
  revalidatePath("/admin/inventario"); revalidatePath("/admin");
}

export async function updateOrderStatusAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const status = String(formData.get("status")) as any;
  await db.update(orders).set({ status, updatedAt: new Date() }).where(eq(orders.id, id));
  // send email
  try {
    const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
    if (order && process.env.RESEND_API_KEY) {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const labels: any = { pending_payment:"Pendiente de pago", paid:"Pagado", packed:"Empacado", shipped:"Enviado", delivered:"Entregado", cancelled:"Cancelado" };
      await resend.emails.send({
        from: process.env.EMAIL_FROM || "Dulces Sueños <onboarding@resend.dev>",
        to: order.customerEmail,
        subject: `Tu pedido ${order.code} está: ${labels[status] || status}`,
        html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto"><h2 style="color:#2F3A5A">Dulces Sueños</h2><p>Hola ${order.customerName},</p><p>El estado de tu pedido <b>${order.code}</b> ahora es: <b>${labels[status] || status}</b>.</p><p>Gracias por comprar en Dulces Sueños.</p></div>`
      });
    }
  } catch (e) { console.error("email error", e); }
  revalidatePath("/admin/pedidos"); revalidatePath("/admin");
}

export async function createSupplierAction(_: any, formData: FormData) {
  await requireAdmin();
  await db.insert(suppliers).values({
    name: String(formData.get("name")), contactName: String(formData.get("contactName")||""),
    phone: String(formData.get("phone")||""), email: String(formData.get("email")||""),
    address: String(formData.get("address")||""), notes: String(formData.get("notes")||""),
  });
  revalidatePath("/admin/inventario");
  return { ok: true };
}

export async function createPurchaseOrderAction(_: any, formData: FormData) {
  await requireAdmin();
  const supplierId = String(formData.get("supplierId"));
  const variantId = String(formData.get("variantId"));
  const quantity = Number(formData.get("quantity"));
  const unitCost = Number(formData.get("unitCost"));
  const [po] = await db.insert(purchaseOrders).values({ supplierId, status: "ordered", total: String(quantity*unitCost), notes: String(formData.get("notes")||"") }).returning();
  await db.insert(purchaseOrderItems).values({ purchaseOrderId: po.id, variantId, quantity, unitCost: String(unitCost) });
  revalidatePath("/admin/inventario");
  return { ok: true };
}

export async function receivePurchaseOrderAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const [po] = await db.select().from(purchaseOrders).where(eq(purchaseOrders.id, id)).limit(1);
  if (!po || po.status === "received") return;
  const items = await db.select().from(purchaseOrderItems).where(eq(purchaseOrderItems.purchaseOrderId, id));
  for (const item of items) {
    const [v] = await db.select().from(productVariants).where(eq(productVariants.id, item.variantId)).limit(1);
    if (v) await db.update(productVariants).set({ stock: v.stock + item.quantity }).where(eq(productVariants.id, v.id));
  }
  await db.update(purchaseOrders).set({ status: "received", receivedAt: new Date() }).where(eq(purchaseOrders.id, id));
  revalidatePath("/admin/inventario");
}

export async function createCampaignAction(_: any, formData: FormData) {
  await requireAdmin();
  await db.insert(campaigns).values({
    name: String(formData.get("name")), subject: String(formData.get("subject")),
    body: String(formData.get("body")), segment: String(formData.get("segment")||"all"), status: "draft",
  });
  revalidatePath("/admin/campanas");
  return { ok: true };
}

export async function sendCampaignAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const [camp] = await db.select().from(campaigns).where(eq(campaigns.id, id)).limit(1);
  if (!camp) return;
  const customers = await db.select().from(users).where(eq(users.role, "customer"));
  let recipients = customers;
  if (camp.segment !== "all") {
    const allBabies = await db.select().from(babies);
    const ranges: Record<string, [number, number]> = { "0-6m": [0, 6], "6-12m": [6, 12], "1-2y": [12, 24] };
    const [min, max] = ranges[camp.segment] || [0, 999];
    const now = new Date();
    const eligible = new Set(allBabies.filter((b) => {
      if (!b.birthDate) return false;
      const birth = new Date(String(b.birthDate));
      const months = (now.getFullYear() - birth.getFullYear()) * 12 + now.getMonth() - birth.getMonth();
      return months >= min && months < max;
    }).map((b) => b.userId));
    recipients = customers.filter((c) => eligible.has(c.id));
  }
  if (process.env.RESEND_API_KEY) {
    const resend = new Resend(process.env.RESEND_API_KEY);
    for (const c of recipients) {
      if (!c.email) continue;
      try {
        await resend.emails.send({ from: process.env.EMAIL_FROM || "Dulces Sueños <onboarding@resend.dev>", to: c.email, subject: camp.subject, html: `<div style="font-family:Arial,sans-serif;max-width:520px"><h2 style="color:#2F3A5A">Dulces Sueños</h2><p>Hola ${c.name || ""},</p><div>${camp.body}</div></div>` });
      } catch (e) { console.error(e); }
    }
  }
  await db.update(campaigns).set({ status: "sent", sentAt: new Date() }).where(eq(campaigns.id, id));
  revalidatePath("/admin/campanas");
}

export async function resolveTicketAction(formData: FormData) {
  await requireAdmin();
  await db.update(supportTickets).set({ status: "resolved" }).where(eq(supportTickets.id, String(formData.get("id"))));
  revalidatePath("/admin");
}
