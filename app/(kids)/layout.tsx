export default function KidsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col">
      <div
        aria-hidden
        className="fixed inset-0 -z-10 bg-cover bg-center"
        style={{ backgroundImage: "url('/images/edukasi.jpg')" }}
      />
      <div aria-hidden className="fixed inset-0 -z-10 bg-black/30" />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-6 py-10">{children}</main>
      <footer className="pb-6 text-center text-sm text-white/90 drop-shadow-md">
        &copy; {new Date().getFullYear()} BimbelKu
      </footer>
    </div>
  );
}
