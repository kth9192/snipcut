import { cn } from "@/lib/utils";

interface GridSkeletonProps {
  className?: string;
  itemClass?: string;
  count?: number;
}

export const GridSkeleton = ({
  className,
  itemClass,
  count = 12,
}: GridSkeletonProps) => {
  return (
    <div
      className={cn(
        "grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 animate-pulse",
        className,
      )}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={cn("aspect-video w-full rounded-md bg-gray-200", itemClass)}
        />
      ))}
    </div>
  );
};
