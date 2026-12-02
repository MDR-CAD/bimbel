import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/admin/login-form';
import { getSession } from '@/lib/auth';

export const metadata = { title: 'Login Admin · AHE Sengon' };

export default async function AdminLogin() {
  if (await getSession().catch(() => null)) redirect('/admin/dashboard');
  return <LoginForm />;
}
