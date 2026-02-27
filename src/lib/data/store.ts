// ============================================================
// 匠データ (Takumi Data) - In-Memory Data Store with CRUD
// ============================================================

import type { PaginatedResponse, StatsResponse } from "./types";
import {
  projects as seedProjects,
  experts as seedExperts,
  benchmarks as seedBenchmarks,
  datasets as seedDatasets,
  organizations as seedOrgs,
  contracts as seedContracts,
  notifications as seedNotifications,
  qualityReports as seedQualityReports,
  activityFeed as seedActivityFeed,
  domains,
  qualityTiers,
  dataFormats,
  plans,
} from "./seed";

// Deep clone helper
function clone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

// --- In-memory stores (initialized from seed) ---

let projectsStore = clone(seedProjects);
let expertsStore = clone(seedExperts);
let benchmarksStore = clone(seedBenchmarks);
let datasetsStore = clone(seedDatasets);
let orgsStore = clone(seedOrgs);
let contractsStore = clone(seedContracts);
let notificationsStore = clone(seedNotifications);
let qualityReportsStore = clone(seedQualityReports);
const activityFeedStore = clone(seedActivityFeed);

// --- Generic pagination helper ---

function paginate<T>(
  items: T[],
  page: number,
  perPage: number
): PaginatedResponse<T> {
  const total = items.length;
  const totalPages = Math.ceil(total / perPage);
  const start = (page - 1) * perPage;
  const data = items.slice(start, start + perPage);
  return {
    data,
    meta: { total, page, per_page: perPage, total_pages: totalPages },
  };
}

// --- Generic search/filter/sort ---

function filterBySearch<T>(items: T[], search: string, fields: (keyof T)[]): T[] {
  if (!search) return items;
  const lower = search.toLowerCase();
  return items.filter((item) =>
    fields.some((field) => {
      const val = item[field];
      if (typeof val === "string") return val.toLowerCase().includes(lower);
      return false;
    })
  );
}

function sortItems<T>(items: T[], sortBy: string, order: "asc" | "desc"): T[] {
  return [...items].sort((a, b) => {
    const aVal = (a as Record<string, unknown>)[sortBy];
    const bVal = (b as Record<string, unknown>)[sortBy];
    if (typeof aVal === "string" && typeof bVal === "string") {
      return order === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }
    if (typeof aVal === "number" && typeof bVal === "number") {
      return order === "asc" ? aVal - bVal : bVal - aVal;
    }
    return 0;
  });
}

// --- Projects CRUD ---

export const projectsCrud = {
  list(params: {
    page?: number;
    per_page?: number;
    search?: string;
    status?: string;
    domain?: string;
    sort_by?: string;
    order?: "asc" | "desc";
  }) {
    let items = clone(projectsStore);
    if (params.search) {
      items = filterBySearch(items, params.search, ["title", "description", "id"]);
    }
    if (params.status) {
      items = items.filter((i) => i.status === params.status);
    }
    if (params.domain) {
      items = items.filter((i) => i.domainId === params.domain);
    }
    if (params.sort_by) {
      items = sortItems(items, params.sort_by, params.order || "desc");
    }
    return paginate(items, params.page || 1, params.per_page || 10);
  },
  get(id: string) {
    return projectsStore.find((p) => p.id === id) || null;
  },
  create(data: Partial<typeof projectsStore[0]>) {
    const newItem = {
      id: `PRJ-${String(projectsStore.length + 1).padStart(3, "0")}`,
      title: data.title || "",
      domainId: data.domainId || "finance",
      dataFormat: data.dataFormat || "sft-pairs",
      status: "scoping" as const,
      clientOrgId: data.clientOrgId || "ORG-001",
      createdAt: new Date().toISOString(),
      targetDeadline: data.targetDeadline || "",
      qualityTierId: data.qualityTierId || "standard",
      budgetJpy: data.budgetJpy || 0,
      description: data.description || "",
      qualityScore: null,
      progress: 0,
      assignedExpertIds: [] as string[],
    };
    projectsStore.push(newItem);
    return newItem;
  },
  update(id: string, data: Partial<typeof projectsStore[0]>) {
    const idx = projectsStore.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    projectsStore[idx] = { ...projectsStore[idx], ...data };
    return projectsStore[idx];
  },
  delete(id: string) {
    const idx = projectsStore.findIndex((p) => p.id === id);
    if (idx === -1) return false;
    projectsStore.splice(idx, 1);
    return true;
  },
  stats(): StatsResponse {
    const byStatus: Record<string, number> = {};
    const byDomain: Record<string, number> = {};
    projectsStore.forEach((p) => {
      byStatus[p.status] = (byStatus[p.status] || 0) + 1;
      byDomain[p.domainId] = (byDomain[p.domainId] || 0) + 1;
    });
    return {
      total: projectsStore.length,
      byStatus,
      byDomain,
      trend: [
        { month: "2025-10", count: 2 },
        { month: "2025-11", count: 3 },
        { month: "2025-12", count: 4 },
        { month: "2026-01", count: 6 },
        { month: "2026-02", count: 12 },
      ],
    };
  },
};

// --- Experts CRUD ---

export const expertsCrud = {
  list(params: {
    page?: number;
    per_page?: number;
    search?: string;
    domain?: string;
    availability?: string;
    sort_by?: string;
    order?: "asc" | "desc";
  }) {
    let items = clone(expertsStore);
    if (params.search) {
      items = filterBySearch(items, params.search, ["displayName", "institution", "bio"]);
    }
    if (params.domain) {
      items = items.filter((i) => i.domainIds.includes(params.domain as typeof i.domainIds[0]));
    }
    if (params.availability) {
      items = items.filter((i) => i.availabilityStatus === params.availability);
    }
    if (params.sort_by) {
      items = sortItems(items, params.sort_by, params.order || "desc");
    }
    return paginate(items, params.page || 1, params.per_page || 10);
  },
  get(id: string) {
    return expertsStore.find((e) => e.id === id) || null;
  },
  create(data: Partial<typeof expertsStore[0]>) {
    const newItem = {
      id: `EXP-${String(expertsStore.length + 1).padStart(3, "0")}`,
      displayName: data.displayName || "",
      domainIds: data.domainIds || [],
      yearsExperience: data.yearsExperience || 0,
      institution: data.institution || "",
      qualifications: data.qualifications || [],
      ratingScore: data.ratingScore || 0,
      availabilityStatus: data.availabilityStatus || ("available" as const),
      bio: data.bio || "",
      verifiedAt: new Date().toISOString(),
      projectCount: 0,
      avatarInitials: data.avatarInitials || "",
    };
    expertsStore.push(newItem);
    return newItem;
  },
  update(id: string, data: Partial<typeof expertsStore[0]>) {
    const idx = expertsStore.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    expertsStore[idx] = { ...expertsStore[idx], ...data };
    return expertsStore[idx];
  },
  delete(id: string) {
    const idx = expertsStore.findIndex((e) => e.id === id);
    if (idx === -1) return false;
    expertsStore.splice(idx, 1);
    return true;
  },
  stats(): StatsResponse {
    const byStatus: Record<string, number> = {};
    const byDomain: Record<string, number> = {};
    expertsStore.forEach((e) => {
      byStatus[e.availabilityStatus] = (byStatus[e.availabilityStatus] || 0) + 1;
      e.domainIds.forEach((d) => {
        byDomain[d] = (byDomain[d] || 0) + 1;
      });
    });
    return { total: expertsStore.length, byStatus, byDomain, trend: [] };
  },
};

// --- Benchmarks CRUD ---

export const benchmarksCrud = {
  list(params: {
    page?: number;
    per_page?: number;
    search?: string;
    domain?: string;
    sort_by?: string;
    order?: "asc" | "desc";
  }) {
    let items = clone(benchmarksStore);
    if (params.search) {
      items = filterBySearch(items, params.search, ["name", "description"]);
    }
    if (params.domain) {
      items = items.filter((i) => i.domainId === params.domain);
    }
    if (params.sort_by) {
      items = sortItems(items, params.sort_by, params.order || "desc");
    }
    return paginate(items, params.page || 1, params.per_page || 10);
  },
  get(id: string) {
    return benchmarksStore.find((b) => b.id === id) || null;
  },
  create(data: Partial<typeof benchmarksStore[0]>) {
    const newItem = {
      id: `BM-${String(benchmarksStore.length + 1).padStart(3, "0")}`,
      name: data.name || "",
      description: data.description || "",
      domainId: data.domainId || "finance",
      questionCount: data.questionCount || 0,
      categories: data.categories || [],
      version: data.version || "v1.0",
      isPublic: data.isPublic ?? false,
      createdBy: data.createdBy || "",
      publishedAt: new Date().toISOString(),
      scores: data.scores || [],
    };
    benchmarksStore.push(newItem);
    return newItem;
  },
  update(id: string, data: Partial<typeof benchmarksStore[0]>) {
    const idx = benchmarksStore.findIndex((b) => b.id === id);
    if (idx === -1) return null;
    benchmarksStore[idx] = { ...benchmarksStore[idx], ...data };
    return benchmarksStore[idx];
  },
  delete(id: string) {
    const idx = benchmarksStore.findIndex((b) => b.id === id);
    if (idx === -1) return false;
    benchmarksStore.splice(idx, 1);
    return true;
  },
  stats(): StatsResponse {
    const byDomain: Record<string, number> = {};
    benchmarksStore.forEach((b) => {
      byDomain[b.domainId] = (byDomain[b.domainId] || 0) + 1;
    });
    return { total: benchmarksStore.length, byStatus: {}, byDomain, trend: [] };
  },
};

// --- Datasets CRUD ---

export const datasetsCrud = {
  list(params: {
    page?: number;
    per_page?: number;
    search?: string;
    domain?: string;
    format?: string;
    quality_tier?: string;
    sort_by?: string;
    order?: "asc" | "desc";
  }) {
    let items = clone(datasetsStore);
    if (params.search) {
      items = filterBySearch(items, params.search, ["name", "description"]);
    }
    if (params.domain) {
      items = items.filter((i) => i.domainId === params.domain);
    }
    if (params.format) {
      items = items.filter((i) => i.dataFormat === params.format);
    }
    if (params.quality_tier) {
      items = items.filter((i) => i.qualityTierId === params.quality_tier);
    }
    if (params.sort_by) {
      items = sortItems(items, params.sort_by, params.order || "desc");
    }
    return paginate(items, params.page || 1, params.per_page || 10);
  },
  get(id: string) {
    return datasetsStore.find((d) => d.id === id) || null;
  },
  create(data: Partial<typeof datasetsStore[0]>) {
    const newItem = {
      id: `DS-${String(datasetsStore.length + 1).padStart(3, "0")}`,
      name: data.name || "",
      domainId: data.domainId || "finance",
      dataFormat: data.dataFormat || "sft-pairs",
      recordCount: data.recordCount || 0,
      qualityScore: data.qualityScore || 0,
      qualityTierId: data.qualityTierId || "standard",
      version: data.version || "v1.0",
      projectId: data.projectId || null,
      sizeBytes: data.sizeBytes || 0,
      publishedAt: new Date().toISOString(),
      description: data.description || "",
    };
    datasetsStore.push(newItem);
    return newItem;
  },
  update(id: string, data: Partial<typeof datasetsStore[0]>) {
    const idx = datasetsStore.findIndex((d) => d.id === id);
    if (idx === -1) return null;
    datasetsStore[idx] = { ...datasetsStore[idx], ...data };
    return datasetsStore[idx];
  },
  delete(id: string) {
    const idx = datasetsStore.findIndex((d) => d.id === id);
    if (idx === -1) return false;
    datasetsStore.splice(idx, 1);
    return true;
  },
  stats(): StatsResponse {
    const byDomain: Record<string, number> = {};
    datasetsStore.forEach((d) => {
      byDomain[d.domainId] = (byDomain[d.domainId] || 0) + 1;
    });
    return { total: datasetsStore.length, byStatus: {}, byDomain, trend: [] };
  },
};

// --- Organizations CRUD ---

export const orgsCrud = {
  list(params: {
    page?: number;
    per_page?: number;
    search?: string;
    sort_by?: string;
    order?: "asc" | "desc";
  }) {
    let items = clone(orgsStore);
    if (params.search) {
      items = filterBySearch(items, params.search, ["name", "industry"]);
    }
    if (params.sort_by) {
      items = sortItems(items, params.sort_by, params.order || "desc");
    }
    return paginate(items, params.page || 1, params.per_page || 10);
  },
  get(id: string) {
    return orgsStore.find((o) => o.id === id) || null;
  },
  create(data: Partial<typeof orgsStore[0]>) {
    const newItem = {
      id: `ORG-${String(orgsStore.length + 1).padStart(3, "0")}`,
      name: data.name || "",
      industry: data.industry || "",
      planId: data.planId || ("starter" as const),
      contractStatus: "pending" as const,
      createdAt: new Date().toISOString(),
      memberCount: data.memberCount || 1,
      primaryContactName: data.primaryContactName || "",
      primaryContactEmail: data.primaryContactEmail || "",
    };
    orgsStore.push(newItem);
    return newItem;
  },
  update(id: string, data: Partial<typeof orgsStore[0]>) {
    const idx = orgsStore.findIndex((o) => o.id === id);
    if (idx === -1) return null;
    orgsStore[idx] = { ...orgsStore[idx], ...data };
    return orgsStore[idx];
  },
  delete(id: string) {
    const idx = orgsStore.findIndex((o) => o.id === id);
    if (idx === -1) return false;
    orgsStore.splice(idx, 1);
    return true;
  },
  stats(): StatsResponse {
    const byStatus: Record<string, number> = {};
    orgsStore.forEach((o) => {
      byStatus[o.contractStatus] = (byStatus[o.contractStatus] || 0) + 1;
    });
    return { total: orgsStore.length, byStatus, byDomain: {}, trend: [] };
  },
};

// --- Contracts CRUD ---

export const contractsCrud = {
  list(params: {
    page?: number;
    per_page?: number;
    search?: string;
    status?: string;
    sort_by?: string;
    order?: "asc" | "desc";
  }) {
    let items = clone(contractsStore);
    if (params.search) {
      items = filterBySearch(items, params.search, ["clientOrgName"]);
    }
    if (params.status) {
      items = items.filter((i) => i.status === params.status);
    }
    if (params.sort_by) {
      items = sortItems(items, params.sort_by, params.order || "desc");
    }
    return paginate(items, params.page || 1, params.per_page || 10);
  },
  get(id: string) {
    return contractsStore.find((c) => c.id === id) || null;
  },
  create(data: Partial<typeof contractsStore[0]>) {
    const newItem = {
      id: `CTR-${String(contractsStore.length + 1).padStart(3, "0")}`,
      clientOrgId: data.clientOrgId || "",
      clientOrgName: data.clientOrgName || "",
      planId: data.planId || ("starter" as const),
      startDate: data.startDate || "",
      endDate: data.endDate || "",
      acvJpy: data.acvJpy || 0,
      billingCycle: data.billingCycle || ("annual" as const),
      status: "pending" as const,
      autoRenew: data.autoRenew ?? false,
      signedAt: new Date().toISOString(),
    };
    contractsStore.push(newItem);
    return newItem;
  },
  update(id: string, data: Partial<typeof contractsStore[0]>) {
    const idx = contractsStore.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    contractsStore[idx] = { ...contractsStore[idx], ...data };
    return contractsStore[idx];
  },
  delete(id: string) {
    const idx = contractsStore.findIndex((c) => c.id === id);
    if (idx === -1) return false;
    contractsStore.splice(idx, 1);
    return true;
  },
  stats(): StatsResponse {
    const byStatus: Record<string, number> = {};
    contractsStore.forEach((c) => {
      byStatus[c.status] = (byStatus[c.status] || 0) + 1;
    });
    return { total: contractsStore.length, byStatus, byDomain: {}, trend: [] };
  },
};

// --- Notifications ---

export const notificationsCrud = {
  list(params: { page?: number; per_page?: number; type?: string; unread_only?: boolean }) {
    let items = clone(notificationsStore);
    if (params.type) {
      items = items.filter((i) => i.type === params.type);
    }
    if (params.unread_only) {
      items = items.filter((i) => !i.isRead);
    }
    items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return paginate(items, params.page || 1, params.per_page || 20);
  },
  markRead(id: string) {
    const n = notificationsStore.find((n) => n.id === id);
    if (n) n.isRead = true;
    return n;
  },
  markAllRead() {
    notificationsStore.forEach((n) => (n.isRead = true));
    return { updated: notificationsStore.length };
  },
  unreadCount() {
    return notificationsStore.filter((n) => !n.isRead).length;
  },
};

// --- Quality Reports ---

export const qualityReportsCrud = {
  list(params: { page?: number; per_page?: number }) {
    return paginate(clone(qualityReportsStore), params.page || 1, params.per_page || 10);
  },
  get(id: string) {
    return qualityReportsStore.find((q) => q.id === id) || null;
  },
};

// --- Dashboard ---

export const dashboardData = {
  get() {
    const activeProjects = projectsStore.filter(
      (p) => p.status !== "completed" && p.status !== "delivered"
    ).length;
    const completedProjects = projectsStore.filter(
      (p) => p.status === "completed" || p.status === "delivered"
    );
    const avgQuality =
      completedProjects.length > 0
        ? Math.round(
            (completedProjects.reduce((sum, p) => sum + (p.qualityScore || 0), 0) /
              completedProjects.length) *
              10
          ) / 10
        : 0;
    return {
      activeProjects,
      averageQualityScore: avgQuality,
      monthlyDataVolumeMB: 342,
      deliveryRate:
        Math.round(
          (completedProjects.length / Math.max(projectsStore.length, 1)) * 1000
        ) / 10,
      recentProjects: projectsStore.slice(0, 5),
      qualityTrend: [
        { month: "2025-09", score: 82.0 },
        { month: "2025-10", score: 84.5 },
        { month: "2025-11", score: 86.2 },
        { month: "2025-12", score: 88.0 },
        { month: "2026-01", score: 90.3 },
        { month: "2026-02", score: 92.1 },
      ],
      domainDistribution: [
        { domain: "金融", count: 5 },
        { domain: "サイバーセキュリティ", count: 3 },
        { domain: "ソフトウェアエンジニアリング", count: 3 },
        { domain: "製造", count: 2 },
      ],
      activityFeed: activityFeedStore,
    };
  },
};

// --- Master data exports ---

export const masterData = {
  domains: () => clone(domains),
  qualityTiers: () => clone(qualityTiers),
  dataFormats: () => clone(dataFormats),
  plans: () => clone(plans),
};
