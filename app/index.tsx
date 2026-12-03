import { Redirect } from 'expo-router';

/** Home. Onboarding lives here from step 3 (PROFILE-01); for now it goes straight to today. */
export default function Index() {
  return <Redirect href="/today" />;
}
