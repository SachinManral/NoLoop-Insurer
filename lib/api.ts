// Shared NoLoop API client — re-exported from @noloop/ui.
// Only `homeForRole` is specialised: inside the insurer portal, insurer/TPA
// roles route to "/" instead of a cross-site redirect.
// (A local export shadows the star re-export of the same name.)
export * from "@noloop/ui";
import { homeForRole as sharedHomeForRole } from "@noloop/ui";

export function homeForRole(role: string): string {
  return sharedHomeForRole(role, "insurer");
}
