import { redirect } from 'next/navigation';
import { Dashboard } from '@/components/admin/dashboard';
import { getSession } from '@/lib/auth';
import { loadAdminData } from '@/lib/admin-data';
import { getSettings } from '@/lib/data';
import { sheetsConfigured } from '@/lib/sheets';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Dashboard Admin · AHE Sengon' };

export default async function AdminDashboardPage() {
  const session = await getSession().catch(() => null);
  if (!session) redirect('/admin/login');

  if (!sheetsConfigured()) {
    return <p className="p-8 text-center text-slate-600">Google Sheets belum dikonfigurasi (lihat README).</p>;
  }
  const [data, settings] = await Promise.all([loadAdminData(), getSettings()]);
  return <Dashboard {...data} username={session.username} namaLembaga={settings.nama_lembaga} />;
}
