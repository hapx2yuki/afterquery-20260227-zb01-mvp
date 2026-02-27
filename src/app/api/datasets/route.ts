import { NextRequest, NextResponse } from "next/server";
import { datasetsCrud } from "@/lib/data/store";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const result = datasetsCrud.list({
    page: Number(sp.get("page")) || 1,
    per_page: Number(sp.get("per_page")) || 10,
    search: sp.get("search") || undefined,
    domain: sp.get("domain") || undefined,
    format: sp.get("format") || undefined,
    quality_tier: sp.get("quality_tier") || undefined,
    sort_by: sp.get("sort_by") || undefined,
    order: (sp.get("order") as "asc" | "desc") || undefined,
  });
  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const dataset = datasetsCrud.create(body);
  return NextResponse.json({ data: dataset }, { status: 201 });
}
