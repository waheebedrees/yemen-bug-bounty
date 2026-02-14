import Hero from '@/components/Hero';
import Card from '@/components/Card';
import DefaultLayout from '@/components/DefaultLayout';
  
export default function PrivacyPage() {
  return (
    <DefaultLayout>
      <Hero title="Privacy Policy" subtitle="We are committed to protecting your privacy." />

      <section className="max-w-6xl mx-auto px-6 py-12">
        <Card>
          <p className="text-red-300/80 mb-6">This page outlines what data we collect, how we use it, and your rights.</p>

          <section className="mb-6">
            <h2 className="text-2xl font-semibold mb-2">Data We Collect</h2>
            <ul className="list-disc ml-6 text-red-300/80">
              <li>Account information (email, display name).</li>
              <li>Authentication cookies and session tokens to secure your sessions.</li>
              <li>Report content you submit (vulnerability details, PoC files).</li>
              <li>Basic usage metrics and logs for platform reliability and security.</li>
            </ul>
          </section>

          <section className="mb-6">
            <h2 className="text-2xl font-semibold mb-2">How We Use Data</h2>
            <p className="text-red-300/80">We use collected data to authenticate users, triage reports, contact stakeholders, and improve the platform. We do not sell personal data.</p>
          </section>

          <section className="mb-6">
            <h2 className="text-2xl font-semibold mb-2">Cookies & Security</h2>
            <p className="text-red-300/80">Authentication uses secure cookies (session tokens, refresh tokens). For cross-origin setups, cookies require proper SameSite and Secure attributes; consult your deployment docs.</p>
          </section>

          <section className="mb-6">
            <h2 className="text-2xl font-semibold mb-2">Your Rights</h2>
            <p className="text-red-300/80">You can request data export or deletion by contacting <a href="mailto:privacy@yemen-bug-bounty.com" className="text-red-400 hover:underline">privacy@yemen-bug-bounty.com</a>. We will respond within 30 days where applicable.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-2">Contact</h2>
            <p className="text-red-300/80">Questions about this policy: <a href="mailto:privacy@yemen-bug-bounty.com" className="text-red-400 hover:underline">privacy@yemen-bug-bounty.com</a></p>
          </section>
        </Card>
      </section>
    </DefaultLayout>
  );
}
