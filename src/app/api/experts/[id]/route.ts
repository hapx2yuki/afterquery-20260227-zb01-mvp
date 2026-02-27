import { NextRequest, NextResponse } from "next/server";
import { expertsCrud } from "@/lib/data/store";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const expert = expertsCrud.get(id);
  if (!expert) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ data: expert });
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const expert = expertsCrud.update(id, body);
  if (!expert) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ data: expert });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const deleted = expertsCrud.delete(id);
  if (!deleted) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ success: true });
}
