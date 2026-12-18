// src/lib/roles.ts -- pure role mapping shared by server routes and client panels
import type { Role } from "./schemas";

export type DashboardRole = "creator" | "freelancer" | "brand" | "both";

/** Legacy "editor" accounts get the freelancer experience. Admins see both panels. */
export function dashboardRoleFor(role: Role | string | undefined): DashboardRole {
  switch (role) {
    case "creator":
      return "creator";
    case "freelancer":
    case "editor":
      return "freelancer";
    case "brand":
      return "brand";
    case "admin":
      return "both";
    default:
      return "brand";
  }
}

export type DashboardTabId = "creator" | "freelancer" | "brand";

export type DashboardTab = {
  id: DashboardTabId;
  label: string;
  soon?: boolean;
};

/** The tabs a role is allowed to see. The Brand slot is kept for later. */
export function dashboardTabsFor(role: DashboardRole): DashboardTab[] {
  switch (role) {
    case "creator":
      return [{ id: "creator", label: "Creator" }];
    case "freelancer":
      return [{ id: "freelancer", label: "Freelancer" }];
    case "brand":
      return [{ id: "brand", label: "Brand", soon: true }];
    case "both":
      return [
        { id: "creator", label: "Creator" },
        { id: "freelancer", label: "Freelancer" },
      ];
  }
}

/** Human readable role label for badges. */
export function roleLabel(role: Role | string | undefined): string {
  if (role === "editor") return "Freelancer";
  if (!role) return "Member";
  return role.charAt(0).toUpperCase() + role.slice(1);
}
