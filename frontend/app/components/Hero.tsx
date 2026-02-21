export default function Hero({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <header className="relative overflow-hidden bg-gradient-to-br from-background via-muted/50 to-background border-b border-border">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--primary)_0,_transparent_20%)] opacity-20 pointer-events-none" />
      <div className="max-w-6xl mx-auto px-6 py-20">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 text-foreground">{title}</h1>
        {subtitle && <p className="text-muted-foreground max-w-2xl">{subtitle}</p>}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </header>
  );
}
