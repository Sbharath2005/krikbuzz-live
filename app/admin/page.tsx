import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { OverControls } from "@/components/admin/over-controls";
import { dataService } from "@/lib/api/service";

export const metadata: Metadata = { title: "Admin" };



export default async function AdminPage() {
  const matchId = await dataService.getFeaturedMatchId();
  const overview = await dataService.getAdminOverview();
  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-4 py-6 sm:px-6 md:py-8">
      <AdminDashboard overview={overview} />
      <div className="max-w-xl">
        <OverControls matchId={matchId} />
      </div>
    </div>
  );
}
