import { Boxes, PackageCheck, PackageX, Tag } from "lucide-react";
import { Hero } from "@/components/hero";
import { OverviewTable } from "@/components/overview-table";
import { getOverview } from "@/lib/queries";

export const metadata = { title: "Quick Overview" };
export const dynamic = "force-dynamic";

export default async function OverviewPage() {
  const generatedAt = new Date().toISOString();
  const rows = await getOverview();

  const totals = rows.reduce(
    (sum, row) => ({
      inStock: sum.inStock + row.inStock,
      outOfStock: sum.outOfStock + row.outOfStock,
      units: sum.units + row.units,
    }),
    { inStock: 0, outOfStock: 0, units: 0 },
  );

  return (
    <>
      <Hero
        crumbs={[{ label: "Home", href: "/" }, { label: "Quick Overview" }]}
        eyebrow="Purchase planning"
        title="QUICK OVERVIEW"
        subtitle="Live stock by category and brand. See what to reorder at a glance."
        stats={[
          { label: "Brands tracked", value: rows.length, icon: <Tag /> },
          { label: "Products in stock", value: totals.inStock, icon: <PackageCheck />, tone: "success" },
          {
            label: "Products out of stock",
            value: totals.outOfStock,
            icon: <PackageX />,
            tone: totals.outOfStock > 0 ? "danger" : "default",
          },
          { label: "Total units", value: totals.units, icon: <Boxes /> },
        ]}
      />
      <OverviewTable
        generatedAt={generatedAt}
        rows={rows.map((row) => ({
          categoryId: row.categoryId,
          category: row.category,
          brandId: row.brandId,
          brand: row.brand,
          inStock: row.inStock,
          outOfStock: row.outOfStock,
          units: row.units,
          outNames: row.outNames,
        }))}
      />
    </>
  );
}
