import { PageHeader, PillLink } from '@/components/ui';
import { getPrograms } from '@/lib/data';

export const revalidate = 60;

export default async function InfoPendaftaran() {
  const programs = await getPrograms();
  return (
    <>
      <PageHeader title="Info Pendaftaran" back="/" />
      <div className="flex flex-col gap-4">
        {programs.map((p, i) => (
          <PillLink key={p.slug} href={`/info/${p.slug}`} from={p.gradientFrom} to={p.gradientTo} index={i}>
            <span className="block text-lg leading-tight font-extrabold">{p.title}</span>
            {p.subtitle && <span className="mt-1 block text-xs leading-tight font-medium opacity-90">{p.subtitle}</span>}
          </PillLink>
        ))}
      </div>
    </>
  );
}
