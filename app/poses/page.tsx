import { Suspense } from "react";
import PoseLibrarySkeleton from "@/components/poses/PoseLibrarySkeleton";
import { getPoses } from "@/lib/pose-queries";
import PoseGrid from "@/components/poses/PoseGrid";
import PageHeader from "@/components/common/PageHeader";
import { CATEGORIES } from "@/components/poses/categories";

interface PageProps {
  searchParams: Promise<{ category?: string }>;
}

export default function PosesPage({ searchParams }: PageProps) {
  return (
    <div className="min-h-screen bg-background">
      <PageHeader currentPage="/poses" />
      <main>
        <Suspense fallback={<PoseLibrarySkeleton />}>
          <PoseLibraryContent searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}

async function PoseLibraryContent({ searchParams }: PageProps) {
  const { category } = await searchParams;

  const activeCategory = CATEGORIES.find((c) => c.value === category)
    ?.value ?? null;

  const allPoses = await getPoses();
  const poses = activeCategory
    ? allPoses.filter((pose) => pose.categories.includes(activeCategory))
    : allPoses;

  return <PoseGrid poses={poses} activeCategory={activeCategory} />;
}
