import type { Product } from "@/types/domain";
type ProductImageSource = Pick<Product, "nome" | "descricao" | "imagem_url">;

const bundledBarcaImages = new Map([
  ["Barca P", "/images/produtos/crepes-no-copo-e-barcas/barca-p-palito.webp"],
  ["Barca M", "/images/produtos/crepes-no-copo-e-barcas/barca-m-palito.webp"],
  ["Barca G", "/images/produtos/crepes-no-copo-e-barcas/barca-g-palito.webp"],
]);

export function resolveDemoProductImage(product: ProductImageSource) {
  const name = product.nome.trim().replace(/\s*[-–—]\s*Copo de Crepes$/i, "");
  return bundledBarcaImages.get(name) ?? null;
}

export function resolveProductImage(product: ProductImageSource) {
  return product.imagem_url?.trim() || resolveDemoProductImage(product);
}
