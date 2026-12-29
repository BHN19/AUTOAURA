import { notFound } from "next/navigation";
import { Boxes, PackageCheck, PackageX, Tag } from "lucide-react";
import { AddNameDialog } from "@/components/add-name-dialog";
import { Hero } from "@/components/hero";
import { SelectableGrid } from "@/components/selectable-grid";
import { SignInLink } from "@/components/sign-in-link";
import { EmptyState } from "@/components/states";
import { getSession } from "@/lib/auth";
import { getCategoryWithBrands } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ categoryId: string }>;
}) {
  const { categoryId } = await params;
  const [category, session] = await Promise.all([getCategoryWithBrands(categoryId), getSession()]);
  if (!category) notFound();

  const totals = category.brands.reduce(
    (sum, b) => ({
      products: sum.products + b.productCount,
      units: sum.units + b.units,
      outOfStock: sum.outOfStock + b.outOfStock,
    }),
    { products: 0, units: 0, outOfStock: 0 },
  );

  const addItem = (
    <AddNameDialog
      buttonLabel="ADD ITEM"
      title="Add brand"
      description={`Add a brand under ${category.name}.`}
      fieldLabel="Brand name"
      placeholder="e.g. Philips"
      endpoint={`/api/categories/${category.id}/brands`}
      noun="Brand"
    />
  );

  return (
    <>
      <Hero
        crumbs={[{ label: "Home", href: "/" }, { label: category.name }]}
        eyebrow="Category"
        title={category.name}
        subtitle="Select a brand to view its products and stock."
        action={session ? addItem : <SignInLink />}
        stats={[
          { label: "Brands", value: category.brands.length, icon: <Tag /> },
          { label: "Products", value: totals.products, icon: <Boxes /> },
          { label: "Units in stock", value: totals.units, icon: <PackageCheck />, tone: "success" },
          {
            label: "Out of stock",
            value: totals.outOfStock,
            icon: <PackageX />,
            tone: totals.outOfStock > 0 ? "danger" : "default",
          },
        ]}
      />

      {category.brands.length === 0 ? (
        <EmptyState
          title="No brands yet"
          description={
            session
              ? "Add the first brand for this category."
              : "Brands will appear here once an admin adds them."
          }
          action={session ? addItem : undefined}
        />
      ) : (
        <SelectableGrid
          isAdmin={Boolean(session)}
          iconType="brand"
          noun="brand"
          searchPlaceholder="Search brands…"
          deleteEndpoint={`/api/categories/${category.id}/brands`}
          deleteWarning="All products and stock counts under them will be deleted too."
          items={category.brands.map((brand) => ({
            id: brand.id,
            name: brand.name,
            href: `/categories/${category.id}/brands/${brand.id}`,
            meta: `${brand.productCount} ${brand.productCount === 1 ? "product" : "products"}`,
            units: brand.units,
            outOfStock: brand.outOfStock,
            productCount: brand.productCount,
          }))}
        />
      )}
    </>
  );
}
