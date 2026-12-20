import rawTcmScale from "@/data/tcm.v1.json";
import { TcmScaleSchema, type TcmScale } from "@/lib/tcm-schema";

let cachedTcmScale: TcmScale | null = null;

export function getTcmScale(): TcmScale {
  if (!cachedTcmScale) {
    cachedTcmScale = TcmScaleSchema.parse(rawTcmScale);
  }
  return cachedTcmScale;
}
