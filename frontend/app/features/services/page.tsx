import Hero from '@/components/Hero';
import Card from '@/components/Card';
import DefaultLayout from '@/components/DefaultLayout';

export default function ServicesPage() {
  return (
    <DefaultLayout>
      <Hero title="Services" subtitle="Security services to help you find, validate and remediate vulnerabilities faster." />

      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid gap-8 md:grid-cols-2">
          <Card>
            <h3 className="text-2xl font-semibold mb-2">Managed Bug Bounty Programs</h3>
            <p className="text-sm text-red-300/80">Full program management: scoping, researcher onboarding, triage, validation and payout handling for private or public programs.</p>
          </Card>

          <Card>
            <h3 className="text-2xl font-semibold mb-2">Triage & Validation</h3>
            <p className="text-sm text-red-300/80">Fast, expert triage to validate reports, reproduce issues and produce actionable remediation steps for your engineering teams.</p>
          </Card>

          <Card>
            <h3 className="text-2xl font-semibold mb-2">Penetration Testing</h3>
            <p className="text-sm text-red-300/80">On-demand penetration testing engagements performed by experienced security engineers, with prioritized findings and remediation guidance.</p>
          </Card>

          <Card>
            <h3 className="text-2xl font-semibold mb-2">Consulting & Advisory</h3>
            <p className="text-sm text-red-300/80">Strategic advice for setting up secure SDLC, vulnerability management, and incident response playbooks.</p>
          </Card>
        </div>

        <div className="mt-10 bg-gradient-to-r from-red-700 to-red-900 p-6 rounded-lg text-white">
          <h4 className="text-xl font-bold">Get started</h4>
          <p className="mt-2 text-sm">Contact our team to discuss your needs and get a tailored plan and pricing.</p>
          <a href="mailto:services@yemen-bug-bounty.com" className="inline-block mt-4 bg-white text-red-900 px-4 py-2 rounded font-semibold">Contact Sales</a>
        </div>
      </section>
    </DefaultLayout>
  );
}
