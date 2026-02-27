import { NextRequest, NextResponse } from "next/server";
import { expertsCrud } from "@/lib/data/store";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const result = expertsCrud.list({
    page: Number(sp.get("page")) || 1,
    per_page: Number(sp.get("per_page")) || 10,
    search: sp.get("search") || undefined,
    domain: sp.get("domain") || undefined,
    availability: sp.get("availability") || undefined,
    sort_by: sp.get("sort_by") || undefined,
    order: (sp.get("order") as "asc" | "desc") || undefined,
  });
  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const expert = expertsCrud.create(body);
  return NextResponse.json({ data: expert }, { status: 201 });
}
