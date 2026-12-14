import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Nombre muy corto"),
  email: z.string().email("Correo inválido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const productSchema = z.object({
  name: z.string().min(2),
  categoryId: z.string().uuid(),
  description: z.string().min(10),
  brand: z.string().optional(),
  material: z.string().optional(),
  ageRange: z.string().optional(),
  basePrice: z.coerce.number().positive(),
  featured: z.coerce.boolean().optional(),
  isActive: z.coerce.boolean().optional(),
});

export const variantSchema = z.object({
  productId: z.string().uuid(),
  sku: z.string().min(2),
  size: z.string().optional(),
  color: z.string().optional(),
  colorHex: z.string().optional(),
  price: z.coerce.number().positive(),
  stock: z.coerce.number().int().min(0),
  minStock: z.coerce.number().int().min(0),
});

export const addressSchema = z.object({
  label: z.string().min(2),
  recipient: z.string().min(2),
  phone: z.string().min(9),
  line1: z.string().min(5),
  district: z.string().min(2),
  city: z.string().default("Huaral"),
  reference: z.string().optional(),
});

export const checkoutSchema = z.object({
  customerName: z.string().min(2),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(9),
  deliveryMethod: z.enum(["delivery", "pickup"]),
  addressId: z.string().uuid().optional().nullable(),
  shippingAddress: z.object({
    line1: z.string().min(5),
    district: z.string().min(2),
    city: z.string().default("Huaral"),
    reference: z.string().optional(),
  }).optional(),
  paymentMethod: z.enum(["yape", "plin", "card", "cash_store", "simulated"]),
  isGift: z.boolean().default(false),
  giftMessage: z.string().max(300).optional(),
  giftWrap: z.boolean().default(false),
  notes: z.string().max(300).optional(),
});

export const supportSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  orderCode: z.string().optional(),
  type: z.enum(["question", "return", "complaint", "other"]),
  subject: z.string().min(3),
  message: z.string().min(10),
});
