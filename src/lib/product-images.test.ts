import { describe, expect, it } from "vitest";
import { resolveDemoProductImage, resolveProductImage } from "@/lib/product-images";
describe("imagens do cardapio", () => {
  it("usa imagem cadastrada", () => {
    expect(resolveProductImage({ nome: "Crepe", descricao: null, imagem_url: "https://cdn.example.invalid/crepe.webp" })).toBe("https://cdn.example.invalid/crepe.webp");
  });
  it("nao reutiliza imagens de outro cliente", () => {
    const product = { nome: "Crepe", descricao: null, imagem_url: null };
    expect(resolveDemoProductImage(product)).toBeNull();
    expect(resolveProductImage(product)).toBeNull();
  });
  it("mostra as barcas confirmadas e respeita a foto cadastrada", () => {
    for (const size of ["P", "M", "G"]) {
      const product = { nome: `Barca ${size}`, descricao: null, imagem_url: null };
      expect(resolveProductImage(product)).toBe(`/images/produtos/crepes-no-copo-e-barcas/barca-${size.toLowerCase()}-palito.webp`);
      expect(resolveProductImage({ ...product, nome: `Barca ${size} - Copo de Crepes` }))
        .toBe(`/images/produtos/crepes-no-copo-e-barcas/barca-${size.toLowerCase()}-palito.webp`);
    }
    expect(resolveProductImage({ nome: "Barca P", descricao: null, imagem_url: "https://cdn.example.invalid/barca.webp" }))
      .toBe("https://cdn.example.invalid/barca.webp");
  });
});
