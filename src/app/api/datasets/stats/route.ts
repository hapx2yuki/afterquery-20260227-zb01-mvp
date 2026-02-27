import { NextResponse } from "next/server";
import { datasetsCrud } from "@/lib/data/store";

export async function GET() {
  return NextResponse.json({ data: datasetsCrud.stats() });
}
