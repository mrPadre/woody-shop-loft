export {
  listProducts,
  listAllProducts,
  getProductBySlug,
  getAdjacentProducts,
  getProductPhotos,
  createProduct,
  updateProduct,
  deleteProduct,
  resolveMediaSrc,
  type ProductWriteInput,
} from "./model/repository";

export type { Product, ProductKey, ContentBlock, ProductContentBlock, ImageSide } from "@/shared/types/product";
