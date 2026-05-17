import { products, type Product } from "@/data/products";
import { tokenize } from "@/lib/utils/normalize";
import { productSearchDocument } from "./lexical";

export type CatalogIndexEntry = {
  productId: string;
  product: Product;
  document: string;
  tokens: string[];
  tokenSet: Set<string>;
};

export function buildCatalogIndex(catalog: Product[] = products): CatalogIndexEntry[] {
  return catalog.map((product) => {
    const document = productSearchDocument(product);
    const tokens = tokenize(document);
    return {
      productId: product.id,
      product,
      document,
      tokens,
      tokenSet: new Set(tokens)
    };
  });
}

export const catalogIndex = buildCatalogIndex(products);
