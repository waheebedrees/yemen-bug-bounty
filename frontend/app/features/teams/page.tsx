import Hero from '@/components/Hero';
import Card from '@/components/Card';
import DefaultLayout from '@/components/DefaultLayout';

const people = [
  { name: 'Aisha Al-Hadid', role: 'Head of Security', bio: '15+ years building secure platforms and leading incident response.' },
  { name: 'Omar Saeed', role: 'Lead Researcher', bio: 'Specialist in web and mobile penetration testing and researcher relations.' },
  { name: 'Fatima Noor', role: 'Triage Manager', bio: 'Expert in report validation and reproducible PoC creation.' },
  { name: 'Khaled Mansour', role: 'Platform Engineer', bio: 'Maintains the platform, integrations and automation.' },
];

export default function TeamsPage() {
  return (
    <DefaultLayout>
      <Hero title="Our Team" subtitle="A cross-functional team of security professionals, researchers and engineers." />

      <section className="max-w-6xl mx-auto px-6 py-16 grid gap-8 md:grid-cols-2">
        {people.map((p) => (
          <Card key={p.name}>
            <h3 className="text-2xl font-semibold">{p.name}</h3>
            <p className="text-sm text-red-300/80 italic">{p.role}</p>
            <p className="mt-2 text-sm">{p.bio}</p>
          </Card>
        ))}
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-16">
        <div className="mt-10">
          <h2 className="text-2xl font-bold mb-2">Work with us</h2>
          <p className="text-red-300/80">We run private and public programs, and partner with organizations for long-term security engagements. To discuss a program or open a partnership, email <a href="mailto:team@yemen-bug-bounty.com" className="text-red-400 hover:underline">team@yemen-bug-bounty.com</a>.</p>
        </div>
      </section>
    </DefaultLayout>
  );
}
