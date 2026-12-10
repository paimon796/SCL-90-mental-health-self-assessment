import rawScale from "@/data/scl90.v1.json";
import {
  MentalHealthScaleSchema,
  type MentalHealthScale,
} from "@/lib/scale-schema";

let cachedScale: MentalHealthScale | null = null;

export function getScl90Scale(): MentalHealthScale {
  if (!cachedScale) {
    cachedScale = MentalHealthScaleSchema.parse(rawScale);
  }
  return cachedScale;
}
