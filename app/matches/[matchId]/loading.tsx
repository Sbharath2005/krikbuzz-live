import { LoadingBlock, Skeleton } from "@/components/ui/skeleton";

export default function MatchLoading() {
  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-4 py-6 sm:px-6 md:py-8">
      <Skeleton className="h-28" />
      <Skeleton className="h-56" />
      <LoadingBlock label="Loading match centre" lines={3} />
    </div>
  );
}
