import Hero from '@/components/Hero';
import Card from '@/components/Card';
import DefaultLayout from '@/components/DefaultLayout';


export default function DisclosurePage() {
  return (
    <DefaultLayout>
      <Hero title="Responsible Disclosure" subtitle="How to report vulnerabilities and what to expect." />

      <section className="max-w-6xl mx-auto px-6 py-12">
        <Card>
          <p className="text-red-300/80 mb-6">We welcome responsible vulnerability disclosures from security researchers. This page describes how to report and what to expect.</p>

          <section className="mb-6">
            <h2 className="text-2xl font-semibold mb-2">How to Report</h2>
            <ol className="list-decimal ml-6 text-red-300/80">
              <li>Prepare a detailed report with affected URL(s), steps to reproduce, and any PoC files.</li>
              <li>Submit via the platform report form or email <a href="mailto:security@yemen-bug-bounty.com" className="text-red-400 hover:underline">security@yemen-bug-bounty.com</a>.</li>
              <li>Mark any sensitive attachments as confidential.</li>
            </ol>
          </section>

          <section className="mb-6">
            <h2 className="text-2xl font-semibold mb-2">What We Provide</h2>
            <ul className="list-disc ml-6 text-red-300/80">
              <li>Acknowledgement within 24–72 hours.</li>
              <li>Triage updates and a point-of-contact during validation.</li>
              <li>Credit and reward according to program rules after validation.</li>
            </ul>
          </section>

          <section className="mb-6">
            <h2 className="text-2xl font-semibold mb-2">Safety & Legal</h2>
            <p className="text-red-300/80">Follow our disclosure rules. Do not exfiltrate production data or perform destructive testing. We provide safe harbor when researchers follow program rules and our disclosure guidelines.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-2">Contact</h2>
            <p className="text-red-300/80">Report vulnerabilities: <a href="mailto:security@yemen-bug-bounty.com" className="text-red-400 hover:underline">security@yemen-bug-bounty.com</a></p>
          </section>
        </Card>
      </section>
    </DefaultLayout>
  );
}
