"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import {
  LayoutDashboard,
  FolderKanban,
  Users,
  BarChart3,
  Database,
  FileCheck,
  Settings,
  CreditCard,
  Bell,
} from "lucide-react";

const mainNavItems = [
  {
    label: "ダッシュボード",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "プロジェクト一覧",
    href: "/projects",
    icon: FolderKanban,
  },
  {
    label: "エキスパート一覧",
    href: "/experts",
    icon: Users,
  },
  {
    label: "ベンチマーク結果",
    href: "/benchmarks",
    icon: BarChart3,
  },
  {
    label: "データセットカタログ",
    href: "/datasets",
    icon: Database,
  },
  {
    label: "品質レポート",
    href: "/quality-reports",
    icon: FileCheck,
  },
];

const supportNavItems = [
  {
    label: "組織設定",
    href: "/settings",
    icon: Settings,
  },
  {
    label: "請求・契約管理",
    href: "/billing",
    icon: CreditCard,
  },
  {
    label: "通知",
    href: "/notifications",
    icon: Bell,
    badge: 4,
  },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar>
      <SidebarHeader className="border-b px-6 py-4">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
            匠
          </div>
          <div>
            <div className="font-bold text-sm">匠データ</div>
            <div className="text-[10px] text-muted-foreground">Takumi Data</div>
          </div>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>メイン</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNavItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton asChild isActive={pathname === item.href || pathname.startsWith(item.href + "/")}>
                    <Link href={item.href}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>サポート</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {supportNavItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton asChild isActive={pathname === item.href || pathname.startsWith(item.href + "/")}>
                    <Link href={item.href}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.label}</span>
                      {item.badge && (
                        <Badge variant="destructive" className="ml-auto h-5 min-w-5 px-1 text-[10px]">
                          {item.badge}
                        </Badge>
                      )}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-xs font-medium">
            松隆
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium">松本 隆</span>
            <span className="text-xs text-muted-foreground">三菱UFJ FG</span>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
