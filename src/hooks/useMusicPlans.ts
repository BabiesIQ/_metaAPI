import { useQuery } from "@tanstack/react-query";
import { getPlans } from "@/lib/api";

export function useMusicPlans() {
  const { data } = useQuery({ queryKey: ["music-plans"], queryFn: getPlans });
  const plans = data?.success ? data.data : undefined;
  const free = plans?.find((plan) => plan.name === "free");
  const pro = plans?.find((plan) => plan.name === "pro_plus");

  return {
    freeLimit: free?.limit ?? 500,
    proPrice: pro?.price_inr ?? 99,
    checkoutEnabled: pro?.checkout_enabled === true,
  };
}
