import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/ui';
import { ProgramActions } from '@/components/program-actions';
import { getPrograms, getSettings } from '@/lib/data';
import { posterSrc } from '@/lib/utils';

export const revalidate = 60;

export async function generateStaticParams() {
  return (await getPrograms()).map((p) => ({ slug: p.slug }));
}

export default async function DetailProgram({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [programs, settings] = await Promise.all([getPrograms(), getSettings()]);
  const program = programs.find((p) => p.slug === slug);
  if (!program) notFound();

  return (
    <>
      <PageHeader title="Detail Program" subtitle={program.title} back="/info" />
      <div className="rise mb-6 overflow-hidden rounded-xl border-2 border-white/10 bg-black/20 shadow-[0_10px_25px_rgba(0,0,0,0.5)]">
        {program.posterUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={posterSrc(program.posterUrl)} alt={`Poster ${program.title}`} className="h-auto w-full object-cover" />
        ) : (
          <div
            className="flex aspect-[2/3] items-center justify-center p-6 text-center"
            style={{ background: `linear-gradient(160deg, ${program.gradientFrom}, ${program.gradientTo})` }}
          >
            <div>
              <p className="text-6xl font-black text-white drop-shadow-lg">{program.title}</p>
              <p className="mt-3 text-lg font-semibold text-white/90">{program.subtitle}</p>
            </div>
          </div>
        )}
      </div>
      <ProgramActions program={program} programs={programs} waNumber={settings.wa_number} />
    </>
  );
}
