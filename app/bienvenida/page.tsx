export const dynamic = "force-dynamic";

import { getOnboardingStores } from "@/lib/actions/onboarding";
import { listProductCategories } from "@/lib/actions/categories";
import OnboardingWizard from "@/components/OnboardingWizard";

export default async function BienvenidaPage() {
  const [stores, categories] = await Promise.all([getOnboardingStores(), listProductCategories()]);

  return <OnboardingWizard stores={stores} categories={categories} />;
}
