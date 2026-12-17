export const dynamic = "force-dynamic";

import { getOnboardingStores } from "@/lib/actions/onboarding";
import { listProductCategories } from "@/lib/actions/categories";
import { getMyProfile } from "@/lib/actions/profile";
import { suggestUsername } from "@/lib/username";
import OnboardingWizard from "@/components/OnboardingWizard";

export default async function BienvenidaPage() {
  const [stores, categories, profile] = await Promise.all([
    getOnboardingStores(),
    listProductCategories(),
    getMyProfile(),
  ]);
  const suggestedUsername = suggestUsername(profile.name, profile.email);

  return <OnboardingWizard stores={stores} categories={categories} suggestedUsername={suggestedUsername} />;
}
