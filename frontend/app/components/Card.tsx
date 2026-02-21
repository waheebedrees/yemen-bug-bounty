export default function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`p-6 bg-card border border-border rounded-lg shadow-xl ${className}`}>
      {children}
    </div>
  );
}
