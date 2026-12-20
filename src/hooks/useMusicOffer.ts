import { useQuery } from "@tanstack/react-query";
import { getPlans } from "@/lib/api";

export function useMusicOffer() {
  return useQuery({
    queryKey: ["music-public-plans"],
    queryFn: async () => {
      const response = await getPlans();
      if (!response.success) throw new Error("Could not load Music plans");
      const plans = response.data ?? [];
      return {
        simple: plans.length === 2 && plans.some(plan => plan.name === "pro_plus" && plan.limit === -1),
        freeLimit: plans.find(plan => plan.name === "free")?.limit,
        proPrice: plans.find(plan => plan.name === "pro_plus")?.price ?? 99,
      };
    },
    staleTime: 60_000,
    retry: false,
  });
}
