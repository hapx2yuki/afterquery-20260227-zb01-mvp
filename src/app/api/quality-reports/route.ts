import { NextRequest, NextResponse } from "next/server";
import { qualityReportsCrud } from "@/lib/data/store";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const result = qualityReportsCrud.list({
    page: Number(sp.get("page")) || 1,
    per_page: Number(sp.get("per_page")) || 10,
  });
  return NextResponse.json(result);
}
