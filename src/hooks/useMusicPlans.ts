import { useQuery } from "@tanstack/react-query";
import { getPlans } from "@/lib/api";

export const FREE_MUSIC_DAILY_LIMIT = 2000;

export function useMusicPlans() {
  const { data } = useQuery({ queryKey: ["music-plans"], queryFn: getPlans });
  const plans = data?.success ? data.data : undefined;
  const free = plans?.find((plan) => plan.name === "free");
  const pro = plans?.find((plan) => plan.name === "pro_plus");

  return {
    freeLimit: free?.limit ?? FREE_MUSIC_DAILY_LIMIT,
    proPrice: pro?.price_inr ?? 99,
    proLimit: pro?.limit ?? 5000,
    priorityEnabled: pro?.priority_enabled === true,
    libraryHLS: pro?.library_hls === true,
    freeMinute: free?.requests_per_minute ?? 15,
    proMinute: pro?.requests_per_minute ?? 60,
    checkoutEnabled: pro?.checkout_enabled === true,
  };
}
