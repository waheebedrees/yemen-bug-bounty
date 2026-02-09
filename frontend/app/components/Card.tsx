export default function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`p-6 bg-gradient-to-br from-[#0b1220]/60 to-[#071126]/40 border border-gray-800 rounded-lg shadow-xl ${className}`}>
      {children}
    </div>
  );
}
