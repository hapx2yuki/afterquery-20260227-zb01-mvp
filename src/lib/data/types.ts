// ============================================================
// 匠データ (Takumi Data) - TypeScript Type Definitions
// ============================================================

// --- Master Data Types ---

export type DomainId = "finance" | "cybersecurity" | "software-engineering" | "manufacturing";

export interface Domain {
  id: DomainId;
  name: string;
  description: string;
  subcategories: string[];
}

export type QualityTierId = "standard" | "premium" | "research-grade";

export interface QualityTier {
  id: QualityTierId;
  name: string;
  description: string;
  priceMultiplier: number;
}

export type DataFormatId = "sft-pairs" | "rl-rubric" | "benchmark-set" | "computer-use";

export interface DataFormat {
  id: DataFormatId;
  name: string;
  description: string;
}

export type PlanId = "starter" | "professional" | "enterprise";

export interface Plan {
  id: PlanId;
  name: string;
  description: string;
  priceJpy: number;
  billingCycle: "monthly" | "annual";
  features: string[];
}

// --- Primary Entity Types ---

export type ProjectStatus =
  | "scoping"
  | "matching"
  | "in-progress"
  | "review"
  | "completed"
  | "delivered";

export interface DatasetProject {
  id: string;
  title: string;
  domainId: DomainId;
  dataFormat: DataFormatId;
  status: ProjectStatus;
  clientOrgId: string;
  createdAt: string;
  targetDeadline: string;
  qualityTierId: QualityTierId;
  budgetJpy: number;
  description: string;
  qualityScore: number | null;
  progress: number;
  assignedExpertIds: string[];
}

export type ExpertAvailability = "available" | "busy" | "unavailable";

export interface Expert {
  id: string;
  displayName: string;
  domainIds: DomainId[];
  yearsExperience: number;
  institution: string;
  qualifications: string[];
  ratingScore: number;
  availabilityStatus: ExpertAvailability;
  bio: string;
  verifiedAt: string;
  projectCount: number;
  avatarInitials: string;
}

export interface Benchmark {
  id: string;
  name: string;
  description: string;
  domainId: DomainId;
  questionCount: number;
  categories: string[];
  version: string;
  isPublic: boolean;
  createdBy: string;
  publishedAt: string;
  scores: BenchmarkScore[];
}

export interface BenchmarkScore {
  modelName: string;
  totalScore: number;
  categoryScores: Record<string, number>;
  evaluatedAt: string;
}

export interface Dataset {
  id: string;
  name: string;
  domainId: DomainId;
  dataFormat: DataFormatId;
  recordCount: number;
  qualityScore: number;
  qualityTierId: QualityTierId;
  version: string;
  projectId: string | null;
  sizeBytes: number;
  publishedAt: string;
  description: string;
}

export type ContractStatus = "active" | "pending" | "expired" | "cancelled";

export interface ClientOrganization {
  id: string;
  name: string;
  industry: string;
  planId: PlanId;
  contractStatus: ContractStatus;
  createdAt: string;
  memberCount: number;
  primaryContactName: string;
  primaryContactEmail: string;
}

export interface Contract {
  id: string;
  clientOrgId: string;
  clientOrgName: string;
  planId: PlanId;
  startDate: string;
  endDate: string;
  acvJpy: number;
  billingCycle: "monthly" | "annual";
  status: ContractStatus;
  autoRenew: boolean;
  signedAt: string;
}

// --- Supporting Types ---

export type NotificationType = "project" | "quality" | "billing" | "system";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: string;
  isRead: boolean;
  linkTo: string | null;
}

export interface DashboardStats {
  activeProjects: number;
  averageQualityScore: number;
  monthlyDataVolumeMB: number;
  deliveryRate: number;
  recentProjects: DatasetProject[];
  qualityTrend: { month: string; score: number }[];
  domainDistribution: { domain: string; count: number }[];
  activityFeed: ActivityItem[];
}

export interface ActivityItem {
  id: string;
  type: "project_update" | "quality_report" | "expert_match" | "delivery" | "benchmark";
  message: string;
  timestamp: string;
  actorName: string;
  actorInitials: string;
}

// --- API Types ---

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    per_page: number;
    total_pages: number;
  };
}

export interface StatsResponse {
  total: number;
  byStatus: Record<string, number>;
  byDomain: Record<string, number>;
  trend: { month: string; count: number }[];
}

// --- Quality Report Types ---

export interface QualityReport {
  id: string;
  datasetId: string;
  datasetName: string;
  projectId: string;
  modelDelta: number;
  expertConsensusScore: number;
  domainCoverageIndex: number;
  overallGrade: "A+" | "A" | "B" | "C" | "D";
  categoryScores: { category: string; score: number }[];
  evaluatedAt: string;
  trend: { month: string; modelDelta: number; consensus: number; coverage: number }[];
}
