import { NextResponse } from "next/server";
import { dashboardData, qualityReportsCrud, masterData } from "@/lib/data/store";

export async function GET() {
  const dashboard = dashboardData.get();
  const qualityReports = qualityReportsCrud.list({ page: 1, per_page: 5 });
  return NextResponse.json({
    data: {
      ...dashboard,
      qualityReports: qualityReports.data,
      masterData: {
        domains: masterData.domains(),
        qualityTiers: masterData.qualityTiers(),
        dataFormats: masterData.dataFormats(),
        plans: masterData.plans(),
      },
    },
  });
}
