import { NextResponse } from "next/server";
import { orgsCrud } from "@/lib/data/store";

export async function GET() {
  return NextResponse.json({ data: orgsCrud.stats() });
}
