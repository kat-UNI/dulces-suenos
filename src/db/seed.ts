import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle({ client: sql, schema });

async function main() {
  console.log("Seeding...");
  // clean (order matters)
  await db.delete(schema.purchaseOrderItems);
  await db.delete(schema.purchaseOrders);
  await db.delete(schema.orderItems);
  await db.delete(schema.payments);
  await db.delete(schema.orders);
  await db.delete(schema.favorites);
  await db.delete(schema.productImages);
  await db.delete(schema.productVariants);
  await db.delete(schema.products);
  await db.delete(schema.categories);
  await db.delete(schema.babies);
  await db.delete(schema.addresses);
  await db.delete(schema.supportTickets);
  await db.delete(schema.campaigns);
  await db.delete(schema.suppliers);
  await db.delete(schema.sessions);
  await db.delete(schema.accounts);
  await db.delete(schema.verificationTokens);
  await db.delete(schema.users);

  const passwordHash = await bcrypt.hash("Admin123!", 10);
  await db.insert(schema.users).values({
    name: "Admin Dulces Sueños", email: "admin@dulcessuenos.pe", passwordHash, role: "admin", phone: "987654321"
  });
  const [customer] = await db.insert(schema.users).values({
    name: "María López", email: "maria@example.com", passwordHash: await bcrypt.hash("Cliente123!",10), role: "customer", phone: "912345678"
  }).returning();

  await db.insert(schema.babies).values([
    { userId: customer.id, name: "Luciana", birthDate: "2025-06-15", sex: "F" },
  ]);
  await db.insert(schema.addresses).values([
    { userId: customer.id, label: "Casa", recipient: "María López", phone: "912345678", line1: "Jr. Huallaga 245", district: "Huaral", city: "Huaral", reference: "Frente al parque", isDefault: true },
  ]);

  const cats = await db.insert(schema.categories).values([
    { name: "Ropa", slug: "ropa", description: "Prendas suaves y cómodas para bebé", imageUrl: "https://images.unsplash.com/photo-1522771930-78848d9293e8?w=800&q=80" },
    { name: "Accesorios", slug: "accesorios", description: "Complementos tiernos y útiles", imageUrl: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=800&q=80" },
    { name: "Higiene", slug: "higiene", description: "Cuidado delicado para la piel de tu bebé", imageUrl: "https://images.unsplash.com/photo-1555252333-9f8e92e65df9?w=800&q=80" },
    { name: "Alimentación", slug: "alimentacion", description: "Hora de comer segura y feliz", imageUrl: "https://images.unsplash.com/photo-1584839404042-8bc21d240e91?w=800&q=80" },
    { name: "Regalos", slug: "regalos", description: "Detalles especiales para recién nacidos", imageUrl: "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=800&q=80" },
  ]).returning();
  const cat = Object.fromEntries(cats.map(c => [c.slug, c.id]));

  type P = { category: string; name: string; slug: string; description: string; brand: string; material: string; ageRange: string; basePrice: string; featured?: boolean; images: string[]; variants: {sku:string;size?:string;color?:string;colorHex?:string;price:string;stock:number;minStock:number}[] };
  const products: P[] = [
    { category:"ropa", name:"Body algodón orgánico manga corta", slug:"body-algodon-organico-manga-corta", description:"Body suave de algodón orgánico, ideal para la piel sensible del bebé. Broches inferiores para cambio fácil.", brand:"BabySoft", material:"Algodón orgánico", ageRange:"0-3 meses", basePrice:"35.00", featured:true, images:["https://images.unsplash.com/photo-1522771930-78848d9293e8?w=900&q=80","https://images.unsplash.com/photo-1519689680058-324335c77eba?w=900&q=80"], variants:[
      {sku:"BD-ORG-RN-BL",size:"RN",color:"Blanco",colorHex:"#FFFFFF",price:"35.00",stock:15,minStock:3},
      {sku:"BD-ORG-03-BL",size:"0-3M",color:"Blanco",colorHex:"#FFFFFF",price:"35.00",stock:12,minStock:3},
      {sku:"BD-ORG-03-CE",size:"0-3M",color:"Celeste",colorHex:"#BEE3F8",price:"35.00",stock:8,minStock:3},
    ]},
    { category:"ropa", name:"Enterizo plush con capucha", slug:"enterizo-plush-capucha", description:"Enterizo abrigador de plush suave con capucha de orejitas. Perfecto para noches frescas en Huaral.", brand:"DulceNube", material:"Plush hipoalergénico", ageRange:"3-6 meses", basePrice:"59.90", featured:true, images:["https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=900&q=80"], variants:[
      {sku:"EN-PL-36-ROS",size:"3-6M",color:"Rosa",colorHex:"#F7C6D5",price:"59.90",stock:10,minStock:2},
      {sku:"EN-PL-36-BE",size:"3-6M",color:"Beige",colorHex:"#F5E6D3",price:"59.90",stock:7,minStock:2},
      {sku:"EN-PL-612-ROS",size:"6-12M",color:"Rosa",colorHex:"#F7C6D5",price:"64.90",stock:5,minStock:2},
    ]},
    { category:"ropa", name:"Set 3 pijamas de algodón", slug:"set-3-pijamas-algodon", description:"Pack de 3 pijamas con diseños tiernos. Tela respirable que cuida la piel del bebé toda la noche.", brand:"BabySoft", material:"Algodón", ageRange:"6-12 meses", basePrice:"79.00", featured:true, images:["https://images.unsplash.com/photo-1596870230751-ebdfce98ec42?w=900&q=80"], variants:[
      {sku:"PJ-SET-612-MIX",size:"6-12M",color:"Mix pastel",colorHex:"#E6D9F2",price:"79.00",stock:9,minStock:2},
      {sku:"PJ-SET-1224-MIX",size:"12-24M",color:"Mix pastel",colorHex:"#E6D9F2",price:"85.00",stock:6,minStock:2},
    ]},
    { category:"ropa", name:"Vestido floreado con pañalero", slug:"vestido-floreado-panaler", description:"Hermoso vestido con estampado floral y pañalero a juego. Ideal para ocasiones especiales.", brand:"PequeñaFlor", material:"Algodón y tul", ageRange:"6-12 meses", basePrice:"55.00", images:["https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=900&q=80"], variants:[
      {sku:"VF-FL-612-ROS",size:"6-12M",color:"Rosa",colorHex:"#F4B8C9",price:"55.00",stock:6,minStock:2},
      {sku:"VF-FL-1224-LIL",size:"12-24M",color:"Lila",colorHex:"#D7C3EE",price:"59.00",stock:4,minStock:2},
    ]},
    { category:"ropa", name:"Conjunto gorrito y manoplas", slug:"conjunto-gorrito-manoplas", description:"Set de gorrito y manoplas para recién nacido. Suave, elástico y muy tierno.", brand:"DulceNube", material:"Algodón pima", ageRange:"0-3 meses", basePrice:"29.90", images:["https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=900&q=80"], variants:[
      {sku:"CGM-RN-CE",size:"RN",color:"Celeste",colorHex:"#BEE3F8",price:"29.90",stock:20,minStock:4},
      {sku:"CGM-RN-ROS",size:"RN",color:"Rosa",colorHex:"#F7C6D5",price:"29.90",stock:18,minStock:4},
    ]},
    { category:"ropa", name:"Cardigan tejido a mano", slug:"cardigan-tejido-mano", description:"Cardigan artesanal tejido a mano, abrigador y ligero. Un clásico para tu bebé.", brand:"Tejidos Mamá", material:"Lana baby", ageRange:"3-6 meses", basePrice:"69.00", images:["https://images.unsplash.com/photo-1522771930-78848d9293e8?w=900&q=80"], variants:[
      {sku:"CAR-TM-36-CRE",size:"3-6M",color:"Crema",colorHex:"#FFF3E0",price:"69.00",stock:5,minStock:2},
      {sku:"CAR-TM-612-CRE",size:"6-12M",color:"Crema",colorHex:"#FFF3E0",price:"74.00",stock:4,minStock:2},
    ]},
    { category:"accesorios", name:"Manta de apego conejito", slug:"manta-apego-conejito", description:"Manta de apego ultra suave con peluche de conejito. Acompaña el sueño de tu bebé.", brand:"DulceNube", material:"Microfibra", ageRange:"0-3 meses", basePrice:"42.00", featured:true, images:["https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=900&q=80"], variants:[
      {sku:"MA-CO-UNI-BE",size:"Única",color:"Beige",colorHex:"#F5E6D3",price:"42.00",stock:14,minStock:3},
      {sku:"MA-CO-UNI-ROS",size:"Única",color:"Rosa",colorHex:"#F7C6D5",price:"42.00",stock:11,minStock:3},
    ]},
    { category:"accesorios", name:"Babero silicona con recolector", slug:"babero-silicona-recolector", description:"Babero de silicona alimentaria con bolsillo recolector. Fácil de limpiar y muy práctico.", brand:"HappyFeed", material:"Silicona alimentaria", ageRange:"6-12 meses", basePrice:"24.90", images:["https://images.unsplash.com/photo-1584839404042-8bc21d240e91?w=900&q=80"], variants:[
      {sku:"BAB-SIL-SAL",size:"Única",color:"Salmón",colorHex:"#F4AFA0",price:"24.90",stock:25,minStock:5},
      {sku:"BAB-SIL-MEN",size:"Única",color:"Menta",colorHex:"#BFE3D0",price:"24.90",stock:20,minStock:5},
      {sku:"BAB-SIL-LIL",size:"Única",color:"Lila",colorHex:"#D7C3EE",price:"24.90",stock:18,minStock:5},
    ]},
    { category:"accesorios", name:"Mochila pañalera materna", slug:"mochila-panaler-materna", description:"Mochila pañalera con múltiples compartimentos, bolsillo térmico y cambiador portátil incluido.", brand:"MamiBag", material:"Poliéster impermeable", ageRange:"0-24 meses", basePrice:"129.00", featured:true, images:["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900&q=80"], variants:[
      {sku:"MP-MB-UNI-ROS",size:"Única",color:"Rosa",colorHex:"#E8BFCB",price:"129.00",stock:7,minStock:2},
      {sku:"MP-MB-UNI-GRI",size:"Única",color:"Gris",colorHex:"#D8D8D8",price:"129.00",stock:6,minStock:2},
    ]},
    { category:"accesorios", name:"Portachupón personalizado", slug:"portachupon-personalizado", description:"Portachupón de silicona con nombre. Seguro, bonito y práctico para no perder el chupón.", brand:"BabySoft", material:"Silicona", ageRange:"0-6 meses", basePrice:"18.00", images:["https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=900&q=80"], variants:[
      {sku:"PC-PER-UNI-CE",size:"Única",color:"Celeste",colorHex:"#BEE3F8",price:"18.00",stock:30,minStock:5},
      {sku:"PC-PER-UNI-ROS",size:"Única",color:"Rosa",colorHex:"#F7C6D5",price:"18.00",stock:30,minStock:5},
    ]},
    { category:"accesorios", name:"Cojín de lactancia ergonómico", slug:"cojin-lactancia-ergonomico", description:"Cojín ergonómico que brinda soporte cómodo durante la lactancia. Funda lavable.", brand:"MamiConfort", material:"Microfibra y relleno premium", ageRange:"0-12 meses", basePrice:"89.00", images:["https://images.unsplash.com/photo-1555252333-9f8e92e65df9?w=900&q=80"], variants:[
      {sku:"CL-ERG-UNI-LIL",size:"Única",color:"Lila",colorHex:"#D7C3EE",price:"89.00",stock:8,minStock:2},
      {sku:"CL-ERG-UNI-BEI",size:"Única",color:"Beige",colorHex:"#F5E6D3",price:"89.00",stock:5,minStock:2},
    ]},
    { category:"higiene", name:"Kit de cuidado e higiene 6 piezas", slug:"kit-cuidado-higiene-6-piezas", description:"Kit completo: cepillo suave, peine, cortaúñas, tijera punta roma, lima y aspirador nasal.", brand:"BabyCare", material:"Plástico ABS seguro", ageRange:"0-12 meses", basePrice:"45.00", featured:true, images:["https://images.unsplash.com/photo-1555252333-9f8e92e65df9?w=900&q=80"], variants:[
      {sku:"KH-BC-6P-CE",size:"Única",color:"Celeste",colorHex:"#BEE3F8",price:"45.00",stock:12,minStock:3},
      {sku:"KH-BC-6P-ROS",size:"Única",color:"Rosa",colorHex:"#F7C6D5",price:"45.00",stock:10,minStock:3},
    ]},
    { category:"higiene", name:"Toalla con capucha de bambú", slug:"toalla-capucha-bambu", description:"Toalla extra suave de fibra de bambú con capucha. Altamente absorbente y gentil con la piel.", brand:"EcoBaby", material:"Fibra de bambú", ageRange:"0-24 meses", basePrice:"39.90", images:["https://images.unsplash.com/photo-1522771930-78848d9293e8?w=900&q=80"], variants:[
      {sku:"TB-BAM-BLA",size:"Única",color:"Blanco",colorHex:"#FFFFFF",price:"39.90",stock:15,minStock:3},
      {sku:"TB-BAM-CRE",size:"Única",color:"Crema",colorHex:"#FFF3E0",price:"39.90",stock:10,minStock:3},
    ]},
    { category:"higiene", name:"Shampoo y jabón hipoalergénico", slug:"shampoo-jabon-hipoalergenico", description:"Pack de shampoo y jabón líquido hipoalergénico, sin lágrimas y con pH neutro.", brand:"SuaveBaby", material:"Fórmula hipoalergénica", ageRange:"0-24 meses", basePrice:"32.00", images:["https://images.unsplash.com/photo-1555252333-9f8e92e65df9?w=900&q=80"], variants:[
      {sku:"SJ-HIP-400",size:"400ml",color:"Natural",colorHex:"#F5F0E8",price:"32.00",stock:20,minStock:5},
    ]},
    { category:"higiene", name:"Pañitos húmedos pack x3", slug:"panitos-humedos-pack-x3", description:"Pack de 3 paquetes de pañitos húmedos con aloe vera. Sin alcohol, ideales para piel sensible.", brand:"SuaveBaby", material:"Fibra suave con aloe", ageRange:"0-24 meses", basePrice:"22.50", images:["https://images.unsplash.com/photo-1584839404042-8bc21d240e91?w=900&q=80"], variants:[
      {sku:"PH-ALOE-3P",size:"Pack x3",color:"Natural",colorHex:"#F5F0E8",price:"22.50",stock:35,minStock:8},
    ]},
    { category:"alimentacion", name:"Set de platos y cubiertos bambú", slug:"set-platos-cubiertos-bambu", description:"Set ecológico con plato, bowl, cuchara y tenedor de bambú. Libre de BPA.", brand:"EcoBaby", material:"Fibra de bambú", ageRange:"6-24 meses", basePrice:"49.00", featured:true, images:["https://images.unsplash.com/photo-1584839404042-8bc21d240e91?w=900&q=80"], variants:[
      {sku:"SPC-BAM-MEN",size:"Única",color:"Menta",colorHex:"#BFE3D0",price:"49.00",stock:10,minStock:2},
      {sku:"SPC-BAM-SAL",size:"Única",color:"Salmón",colorHex:"#F4AFA0",price:"49.00",stock:8,minStock:2},
    ]},
    { category:"alimentacion", name:"Biberón anticólicos 240ml", slug:"biberon-anticolicos-240ml", description:"Biberón con sistema anticólicos, tetina de flujo medio y agarre ergonómico.", brand:"HappyFeed", material:"Polipropileno libre de BPA", ageRange:"0-6 meses", basePrice:"36.00", images:["https://images.unsplash.com/photo-1555252333-9f8e92e65df9?w=900&q=80"], variants:[
      {sku:"BIB-AC-240-BL",size:"240ml",color:"Blanco",colorHex:"#FFFFFF",price:"36.00",stock:16,minStock:4},
      {sku:"BIB-AC-240-ROS",size:"240ml",color:"Rosa",colorHex:"#F7C6D5",price:"36.00",stock:12,minStock:4},
    ]},
    { category:"alimentacion", name:"Vaso entrenador con asas", slug:"vaso-entrenador-asas", description:"Vaso antiderrame con asas suaves, ideal para que el bebé aprenda a tomar solo.", brand:"HappyFeed", material:"Polipropileno libre de BPA", ageRange:"6-12 meses", basePrice:"28.00", images:["https://images.unsplash.com/photo-1584839404042-8bc21d240e91?w=900&q=80"], variants:[
      {sku:"VE-AS-UNI-LIL",size:"Única",color:"Lila",colorHex:"#D7C3EE",price:"28.00",stock:14,minStock:3},
      {sku:"VE-AS-UNI-CE",size:"Única",color:"Celeste",colorHex:"#BEE3F8",price:"28.00",stock:14,minStock:3},
    ]},
    { category:"regalos", name:"Canastilla recién nacido premium", slug:"canastilla-recien-nacido-premium", description:"Canastilla lista para regalar: body, gorrito, manoplas, manta y peluche en caja decorativa.", brand:"Dulces Sueños", material:"Mix algodón premium", ageRange:"0-3 meses", basePrice:"159.00", featured:true, images:["https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=900&q=80","https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=900&q=80"], variants:[
      {sku:"CAN-RN-PREM-ROS",size:"RN",color:"Rosa",colorHex:"#F7C6D5",price:"159.00",stock:6,minStock:2},
      {sku:"CAN-RN-PREM-CE",size:"RN",color:"Celeste",colorHex:"#BEE3F8",price:"159.00",stock:5,minStock:2},
    ]},
    { category:"regalos", name:"Peluche osito dormilón", slug:"peluche-osito-dormilon", description:"Peluche de osito súper suave, perfecto para acompañar la hora de dormir.", brand:"DulceNube", material:"Felpa hipoalergénica", ageRange:"0-24 meses", basePrice:"38.00", images:["https://images.unsplash.com/photo-1559715541-5daf8a0296d0?w=900&q=80"], variants:[
      {sku:"PEL-OSO-BEI",size:"Única",color:"Beige",colorHex:"#F5E6D3",price:"38.00",stock:20,minStock:4},
      {sku:"PEL-OSO-ROS",size:"Única",color:"Rosa",colorHex:"#F7C6D5",price:"38.00",stock:15,minStock:4},
    ]},
    { category:"regalos", name:"Set regalo bienvenida bebé", slug:"set-regalo-bienvenida-bebe", description:"Caja regalo con body, babero, sonajero y tarjeta personalizada. Lista para entregar.", brand:"Dulces Sueños", material:"Algodón y madera", ageRange:"0-3 meses", basePrice:"99.00", featured:false, images:["https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=900&q=80"], variants:[
      {sku:"SR-BB-UNI-NEU",size:"Única",color:"Neutro",colorHex:"#F5EDE6",price:"99.00",stock:10,minStock:2},
    ]},
    { category:"ropa", name:"Pack 5 medias antideslizantes", slug:"pack-5-medias-antideslizantes", description:"Pack de 5 pares de medias con planta antideslizante y diseños adorables.", brand:"BabySoft", material:"Algodón", ageRange:"6-12 meses", basePrice:"25.00", images:["https://images.unsplash.com/photo-1522771930-78848d9293e8?w=900&q=80"], variants:[
      {sku:"MED-5P-612-MIX",size:"6-12M",color:"Mix",colorHex:"#F7D9E3",price:"25.00",stock:25,minStock:5},
      {sku:"MED-5P-1224-MIX",size:"12-24M",color:"Mix",colorHex:"#D7ECF7",price:"27.00",stock:20,minStock:5},
    ]},
  ];

  for (const p of products) {
    const [prod] = await db.insert(schema.products).values({
      categoryId: cat[p.category], name: p.name, slug: p.slug, description: p.description,
      brand: p.brand, material: p.material, ageRange: p.ageRange, basePrice: p.basePrice,
      featured: !!p.featured, isActive: true,
    }).returning();
    await db.insert(schema.productImages).values(p.images.map((url, i) => ({ productId: prod.id, url, alt: p.name, sortOrder: i })));
    await db.insert(schema.productVariants).values(p.variants.map(v => ({
      productId: prod.id, sku: v.sku, size: v.size || "Única", color: v.color || "Único", colorHex: v.colorHex || "#E8E8E8",
      price: v.price, stock: v.stock, minStock: v.minStock,
    })));
  }

  await db.insert(schema.suppliers).values({
    name: "Distribuidora Baby Perú", contactName: "Carlos Rojas", phone: "999888777", email: "ventas@babyperu.pe", address: "Lima, Perú"
  });

  // sample order
  const body = await db.query.products.findFirst({ where: eq(schema.products.slug, "body-algodon-organico-manga-corta"), with: { variants: true } });
  if (body && body.variants[0]) {
    const [order] = await db.insert(schema.orders).values({
      code: "DS-2026-0001", userId: customer.id, customerName: "María López", customerEmail: "maria@example.com", customerPhone: "912345678",
      status: "paid", deliveryMethod: "delivery", shippingAddress: {line1:"Jr. Huallaga 245", district:"Huaral", city:"Huaral", reference:"Frente al parque"},
      subtotal: "35.00", shippingCost: "10.00", total: "45.00", notes: "Entregar en la tarde"
    }).returning();
    await db.insert(schema.orderItems).values({ orderId: order.id, variantId: body.variants[0].id, productName: body.name, variantLabel: "RN / Blanco", quantity: 1, unitPrice: "35.00", lineTotal: "35.00" });
    await db.insert(schema.payments).values({ orderId: order.id, method: "yape", status: "paid", amount: "45.00", provider: "simulated", providerRef: "SIM-SEED", paidAt: new Date() });
  }

  console.log("Seed done.");
  console.log("Admin: admin@dulcessuenos.pe / Admin123!");
  console.log("Cliente: maria@example.com / Cliente123!");
}

main().catch((e) => { console.error(e); process.exit(1); });
