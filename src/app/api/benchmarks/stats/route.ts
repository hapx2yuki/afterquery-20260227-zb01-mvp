import { NextResponse } from "next/server";
import { benchmarksCrud } from "@/lib/data/store";

export async function GET() {
  return NextResponse.json({ data: benchmarksCrud.stats() });
}
