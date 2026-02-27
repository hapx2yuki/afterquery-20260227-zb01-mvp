import { NextRequest, NextResponse } from "next/server";
import { benchmarksCrud } from "@/lib/data/store";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const benchmark = benchmarksCrud.get(id);
  if (!benchmark) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ data: benchmark });
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const benchmark = benchmarksCrud.update(id, body);
  if (!benchmark) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ data: benchmark });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const deleted = benchmarksCrud.delete(id);
  if (!deleted) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ success: true });
}
