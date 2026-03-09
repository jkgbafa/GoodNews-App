import { redirect } from 'next/navigation';
import { getLoggedInUser } from '@/lib/appwrite/server';

export default async function Page() {
  const user = await getLoggedInUser();

  if (!user) {
    return redirect('/auth/sign-in');
  } else {
    redirect('/dashboard/video-clips');
  }
}
