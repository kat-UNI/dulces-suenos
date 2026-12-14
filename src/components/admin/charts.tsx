"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";

const palette = ["#E8AFC2","#C9B3E0","#A9D4EA","#F5D6A7","#A8D8C0"];

export function SalesChart({ data }: { data:any[] }) {
  return <ResponsiveContainer width="100%" height={260}><BarChart data={data}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="month" tick={{fontSize:11,fill:"#6B7593"}} /><YAxis tick={{fontSize:11,fill:"#6B7593"}} /><Tooltip formatter={(v:any)=>[`S/ ${Number(v).toFixed(2)}`,"Ventas"]} /><Bar dataKey="total" fill="#E8AFC2" radius={[8,8,0,0]} /></BarChart></ResponsiveContainer>;
}

export function OrdersChart({ data }: { data:any[] }) {
  return <ResponsiveContainer width="100%" height={220}><LineChart data={data}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="month" tick={{fontSize:11,fill:"#6B7593"}} /><YAxis tick={{fontSize:11,fill:"#6B7593"}} /><Tooltip /><Line type="monotone" dataKey="orders" stroke="#C9B3E0" strokeWidth={3} dot={{fill:"#C9B3E0"}} /></LineChart></ResponsiveContainer>;
}

export function TopProductsChart({ data }: { data:any[] }) {
  return <ResponsiveContainer width="100%" height={240}><PieChart><Pie data={data} dataKey="qty" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={(e:any)=>`${e.name.slice(0,12)}`}>{data.map((_,i)=><Cell key={i} fill={palette[i%palette.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer>;
}
