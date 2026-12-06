// The web preview has no App Store; these stand ins keep the paywall working on screen.
import type { Plan } from '../core/plus';

export type Product = Plan | 'lifetime';
export type BuyResult = 'bought' | 'pending' | 'owned' | 'cancelled' | 'failed';
export const PRODUCT_IDS: Record<Product, string> = {
  monthly: 'com.philipnader.nuzzle.plus.monthly',
  yearly: 'com.philipnader.nuzzle.plus.yearly',
  lifetime: 'com.philipnader.nuzzle.plus.lifetime',
};
export const storePrices = async (): Promise<Partial<Record<Plan, string>>> => ({});
export const buy = async (_product: Plan): Promise<BuyResult> => 'failed';
export const owned = async (): Promise<Product | null> => {
  throw new Error('store unavailable');
};
export const restore = owned;
