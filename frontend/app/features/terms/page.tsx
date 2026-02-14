/* eslint-disable react/no-unescaped-entities */
import Hero from '@/components/Hero';
import Card from '@/components/Card';
import DashboardLayout from "@/dashboard-layout";
export default function TermsPage() {
  return (
    <DashboardLayout>
      <Hero title="Terms of Service" subtitle="By using our services you agree to the following terms and conditions." />

      <section className="max-w-6xl mx-auto px-6 py-12">
        <Card>
          <p className="text-red-300/80 mb-6">Welcome to Yemen Bug Bounty Platform. By using our services you agree to the following terms and conditions.</p>

          <section className="mb-6">
            <h2 className="text-2xl font-semibold mb-2">Acceptance of Terms</h2>
            <p className="text-red-300/80">By accessing or using the platform, you agree to be bound by these Terms. If you do not agree, do not use the service.</p>
          </section>

          <section className="mb-6">
            <h2 className="text-2xl font-semibold mb-2">User Accounts</h2>
            <p className="text-red-300/80">Users must provide accurate information and maintain the confidentiality of their account credentials. You are responsible for all activity under your account.</p>
          </section>

          <section className="mb-6">
            <h2 className="text-2xl font-semibold mb-2">Permitted Use</h2>
            <p className="text-red-300/80">Researchers may submit vulnerability reports in accordance with program rules. You must not perform unauthorized access, data exfiltration, or destructive testing that violates the program scope or applicable law.</p>
          </section>

          <section className="mb-6">
            <h2 className="text-2xl font-semibold mb-2">Report Handling & Rewards</h2>
            <p className="text-red-300/80">Reports will be triaged and validated following our disclosure policy. Rewards are issued per the specific program terms and at the program owner's discretion.</p>
          </section>

          <section className="mb-6">
            <h2 className="text-2xl font-semibold mb-2">Intellectual Property</h2>
            <p className="text-red-300/80">You retain ownership of your submissions; by submitting you grant the platform and program owners a non-exclusive license to use the information for remediation and security purposes.</p>
          </section>

          <section className="mb-6">
            <h2 className="text-2xl font-semibold mb-2">Limitations of Liability</h2>
            <p className="text-red-300/80">The platform is provided "as is". To the fullest extent permitted by law, we disclaim warranties and limit liability for damages arising from use of the service.</p>
          </section>

          <section className="mb-6">
            <h2 className="text-2xl font-semibold mb-2">Governing Law</h2>
            <p className="text-red-300/80">These Terms are governed by applicable law; disputes will be handled in appropriate courts unless otherwise agreed.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-2">Contact</h2>
            <p className="text-red-300/80">Questions about these Terms: <a href="mailto:legal@yemen-bug-bounty.com" className="text-red-400 hover:underline">legal@yemen-bug-bounty.com</a></p>
          </section>
        </Card>
      </section>
    </DashboardLayout>
  );
}
