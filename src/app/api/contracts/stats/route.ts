import { NextResponse } from "next/server";
import { contractsCrud } from "@/lib/data/store";

export async function GET() {
  return NextResponse.json({ data: contractsCrud.stats() });
}
