'use client';

import { useState } from 'react';
import { RegistrationForm } from './registration-form';
import { pillClass, pillStyle } from './ui';
import type { Program } from '@/lib/types';

export function ProgramActions({
  program, programs, waNumber,
}: { program: Program; programs: Program[]; waNumber: string }) {
  const [open, setOpen] = useState(false);

  const tanya = () => {
    const text = encodeURIComponent(
      `Halo, saya ingin bertanya lebih lanjut mengenai program ${program.title} ${program.subtitle}.`,
    );
    window.open(`https://wa.me/${waNumber}?text=${text}`, '_blank');
  };

  return (
    <>
      <div className="flex flex-col gap-4">
        <button onClick={tanya} className={pillClass} style={pillStyle('#b6588c', '#d670aa')}>
          Info Lebih Lanjut
        </button>
        <button onClick={() => setOpen(true)} className={pillClass} style={pillStyle('#50b18f', '#63d4ac')}>
          Formulir Pendaftaran Online
        </button>
      </div>
      {open && (
        <RegistrationForm
          programs={programs}
          initialSlug={program.slug}
          waNumber={waNumber}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
