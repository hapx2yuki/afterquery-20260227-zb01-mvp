import { NextRequest, NextResponse } from "next/server";
import { datasetsCrud } from "@/lib/data/store";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const dataset = datasetsCrud.get(id);
  if (!dataset) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ data: dataset });
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const dataset = datasetsCrud.update(id, body);
  if (!dataset) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ data: dataset });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const deleted = datasetsCrud.delete(id);
  if (!deleted) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ success: true });
}
