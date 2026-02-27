import { NextResponse } from "next/server";
import { expertsCrud } from "@/lib/data/store";

export async function GET() {
  return NextResponse.json({ data: expertsCrud.stats() });
}
