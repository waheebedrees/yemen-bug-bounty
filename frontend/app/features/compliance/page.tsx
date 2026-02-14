import Hero from '@/components/Hero';
import Card from '@/components/Card';
import DefaultLayout from '@/components/DefaultLayout';

export default function CompliancePage() {
  return (
    <DefaultLayout>
      <Hero title="Compliance & Security" subtitle="Our platform is built with security and compliance in mind." />

      <section className="max-w-6xl mx-auto px-6 py-12">
        <Card>
          <p className="text-red-300/80 mb-6">This page highlights key controls and certifications.</p>

          <section className="mb-6">
            <h2 className="text-2xl font-semibold mb-2">Data Protection</h2>
            <p className="text-red-300/80">We encrypt sensitive data at rest and in transit, restrict access to production systems, and maintain audit logs for critical actions.</p>
          </section>

          <section className="mb-6">
            <h2 className="text-2xl font-semibold mb-2">Certifications & Standards</h2>
            <ul className="list-disc ml-6 text-red-300/80">
              <li>Periodic third-party penetration tests.</li>
              <li>Adherence to common standards for vulnerability management.</li>
              <li>Security controls aligned with industry best practices.</li>
            </ul>
          </section>

          <section className="mb-6">
            <h2 className="text-2xl font-semibold mb-2">Access Controls</h2>
            <p className="text-red-300/80">Role-based access controls (RBAC) and least-privilege principles are enforced across the platform. Administrative actions require multi-factor authentication.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-2">Requests & Audits</h2>
            <p className="text-red-300/80">For compliance requests, audit reports or security questionnaires, contact <a href="mailto:compliance@yemen-bug-bounty.com" className="text-red-400 hover:underline">compliance@yemen-bug-bounty.com</a>.</p>
          </section>
        </Card>
      </section>
    </DefaultLayout>
  );
}
