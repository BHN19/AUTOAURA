import { Boxes, Layers, PackageCheck, PackageX } from "lucide-react";
import { AddNameDialog } from "@/components/add-name-dialog";
import { Hero } from "@/components/hero";
import { SelectableGrid } from "@/components/selectable-grid";
import { SignInLink } from "@/components/sign-in-link";
import { EmptyState } from "@/components/states";
import { getSession } from "@/lib/auth";
import { listCategories } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, session] = await Promise.all([listCategories(), getSession()]);

  const totals = categories.reduce(
    (sum, c) => ({
      brands: sum.brands + c.brandCount,
      units: sum.units + c.units,
      outOfStock: sum.outOfStock + c.outOfStock,
    }),
    { brands: 0, units: 0, outOfStock: 0 },
  );

  const addRow = (
    <AddNameDialog
      buttonLabel="ADD ROW"
      title="Add category"
      description="Create a new product category."
      fieldLabel="Category name"
      placeholder="e.g. Seat Covers"
      endpoint="/api/categories"
      noun="Category"
    />
  );

  return (
    <>
      <Hero
        eyebrow="Inventory overview"
        title="PRODUCT CATEGORIES"
        subtitle="Select a category to view its brands and available stock."
        action={session ? addRow : <SignInLink />}
        stats={[
          { label: "Categories", value: categories.length, icon: <Layers /> },
          { label: "Brands", value: totals.brands, icon: <Boxes /> },
          { label: "Units in stock", value: totals.units, icon: <PackageCheck />, tone: "success" },
          {
            label: "Out of stock",
            value: totals.outOfStock,
            icon: <PackageX />,
            tone: totals.outOfStock > 0 ? "danger" : "default",
          },
        ]}
      />

      {categories.length === 0 ? (
        <EmptyState
          title="No categories yet"
          description={
            session
              ? "Add your first product category to get started."
              : "Categories will appear here once an admin adds them."
          }
          action={session ? addRow : undefined}
        />
      ) : (
        <SelectableGrid
          isAdmin={Boolean(session)}
          iconType="category"
          noun="category"
          searchPlaceholder="Search categories…"
          deleteEndpoint="/api/categories"
          deleteWarning="All brands, products and stock counts inside will be deleted too."
          items={categories.map((category) => ({
            id: category.id,
            name: category.name,
            href: `/categories/${category.id}`,
            meta: `${category.brandCount} ${category.brandCount === 1 ? "brand" : "brands"}`,
            units: category.units,
            outOfStock: category.outOfStock,
            productCount: category.productCount,
          }))}
        />
      )}
    </>
  );
}
