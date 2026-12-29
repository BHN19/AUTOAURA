import { notFound } from "next/navigation";
import { Boxes, PackageCheck, PackageX } from "lucide-react";
import { AddNameDialog } from "@/components/add-name-dialog";
import { Hero } from "@/components/hero";
import { SignInLink } from "@/components/sign-in-link";
import { StockTable } from "@/components/stock-table";
import { getSession } from "@/lib/auth";
import { getBrandWithProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function BrandPage({
  params,
}: {
  params: Promise<{ categoryId: string; brandId: string }>;
}) {
  const { categoryId, brandId } = await params;
  const [brand, session] = await Promise.all([
    getBrandWithProducts(categoryId, brandId),
    getSession(),
  ]);
  if (!brand) notFound();

  const units = brand.products.reduce((sum, p) => sum + p.quantity, 0);
  const outOfStock = brand.products.filter((p) => p.quantity === 0).length;

  const addProduct = (
    <AddNameDialog
      buttonLabel="ADD PRODUCT"
      title="Add product"
      description={`Add a product under ${brand.name}. Its available count starts at 0.`}
      fieldLabel="Product name"
      placeholder="e.g. M7000"
      endpoint={`/api/categories/${brand.category.id}/brands/${brand.id}/products`}
      noun="Product"
    />
  );

  return (
    <>
      <Hero
        crumbs={[
          { label: "Home", href: "/" },
          { label: brand.category.name, href: `/categories/${brand.category.id}` },
          { label: brand.name },
        ]}
        eyebrow={brand.category.name}
        title={brand.name}
        subtitle="Product availability and stock."
        action={session ? addProduct : <SignInLink />}
        stats={[
          { label: "Products", value: brand.products.length, icon: <Boxes /> },
          { label: "Units in stock", value: units, icon: <PackageCheck />, tone: "success" },
          {
            label: "Out of stock",
            value: outOfStock,
            icon: <PackageX />,
            tone: outOfStock > 0 ? "danger" : "default",
          },
        ]}
      />
      <StockTable
        products={brand.products.map((p) => ({
          id: p.id,
          name: p.name,
          quantity: p.quantity,
          updatedAt: p.updatedAt.toISOString(),
        }))}
        isAdmin={Boolean(session)}
        emptyAction={addProduct}
        deleteEndpoint={`/api/categories/${brand.category.id}/brands/${brand.id}/products`}
      />
    </>
  );
}
