import { Redirect } from 'expo-router';

import type { Dog } from '@/domain/schema';
import { StoreKey, useStored } from '@/data/store';

/** Home. No profile yet leads to onboarding; otherwise today. */
export default function Index() {
  const dog = useStored<Dog>(StoreKey.dog);
  return <Redirect href={dog ? '/today' : '/onboarding'} />;
}
