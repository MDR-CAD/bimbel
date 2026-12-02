"use client";

import {useState} from "react";

export function CopyButton({text}: {text: string}) {
  const [ok, setOk] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setOk(true);
      setTimeout(() => setOk(false), 2000);
    } catch {}
  };
  return (
    <button
      onClick={copy}
      className="flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5 text-[10px] font-bold text-white uppercase transition hover:bg-white/30 active:scale-90"
    >
      {ok ? "✓ Tersalin" : "⧉ Salin"}
    </button>
  );
}
