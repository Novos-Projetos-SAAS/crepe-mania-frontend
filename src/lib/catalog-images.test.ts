import { describe, expect, it } from 'vitest';
import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import manifest from '../../docs/catalogo-imagens.json';

describe('imagens do catálogo', () => {
  it('mapeia 88 produtos e reutiliza apenas as três fotos aprovadas das barcas', () => {
    expect(manifest.total).toBe(88);
    expect(manifest.produtos).toHaveLength(88);
    expect(new Set(manifest.produtos.map((item) => item.categoria)).size).toBe(12);
    // Carne Louca e Costela Desfiada também têm cadastros históricos na mesma categoria.
    expect(new Set(manifest.produtos.map((item) => `${item.categoria}/${item.nome}`)).size).toBe(85);
    expect(new Set(manifest.produtos.map((item) => item.arquivo)).size).toBe(85);
    const newProducts = manifest.produtos.filter((item) => 'id' in item);
    expect(newProducts.map((item) => item.id)).toEqual(Array.from({ length: 13 }, (_, index) => index + 76));
    for (const item of manifest.produtos) {
      expect(item.arquivo).toMatch(/^public\/images\/produtos\/[a-z-]+\/[a-z0-9-]+\.webp$/);
      expect(item.url).toBe(`https://crepe-mania.vercel.app/${item.arquivo.slice('public/'.length)}`);
    }
  });

  it('contém arquivos WebP válidos para todos os itens prontos', async () => {
    const ready = manifest.produtos.filter((item) => item.status === 'pronta');
    expect(ready).toHaveLength(84);
    for (const item of ready) {
      const bytes = await readFile(resolve(process.cwd(), item.arquivo));
      const metadata = await sharp(bytes).metadata();
      expect(metadata.format, item.arquivo).toBe('webp');
      expect(metadata.width, item.arquivo).toBe(1200);
      expect(metadata.height, item.arquivo).toBe(1200);
      expect(bytes.length, item.arquivo).toBeGreaterThan(20_000);
      if (!('sha256' in item)) throw new Error(`Hash ausente: ${item.arquivo}`);
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(item.sha256);
    }
  });

  it('usa fotos com crepes no palito nos copos e nas barcas', () => {
    const corrected = manifest.produtos.filter((item) => item.categoria === 'crepes-no-copo-e-barcas' || item.categoria === 'barcas');
    expect(corrected).toHaveLength(9);
    for (const item of corrected) expect(item.arquivo).toMatch(/-palito\.webp$/);
  });

  it('deixa sem arquivo apenas as quatro bebidas aguardando confirmação', async () => {
    const pending = manifest.produtos.filter((item) => item.status === 'pendente');
    expect(pending.map((item) => item.nome)).toEqual([
      'Guaraná 2 Litros', 'Coca-Cola 2 Litros', 'Coca-Cola 600ml', 'Coca-Cola Lata',
    ]);
    for (const item of pending) await expect(access(resolve(process.cwd(), item.arquivo))).rejects.toThrow();
  });
});
