import { PageHeader, PillLink } from '@/components/ui';

export default function Spp() {
  return (
    <>
      <PageHeader title="Aplikasi SPP" back="/" />
      <div className="flex flex-col gap-5">
        <PillLink href="/spp/wali" from="#b6588c" to="#d670aa" index={0}>Akses Wali Murid</PillLink>
        <PillLink href="/admin/login" from="#50b18f" to="#63d4ac" index={1}>Login Admin</PillLink>
      </div>
    </>
  );
}
