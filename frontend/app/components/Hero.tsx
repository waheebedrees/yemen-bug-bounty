export default function Hero({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <header className="relative overflow-hidden bg-gradient-to-r from-[#0f172a] via-[#071126] to-[#0b1220] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_#4f46e5_0,_transparent_20%)] opacity-20 pointer-events-none" />
      <div className="max-w-6xl mx-auto px-6 py-20">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">{title}</h1>
        {subtitle && <p className="text-red-300/80 max-w-2xl">{subtitle}</p>}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </header>
  );
}
