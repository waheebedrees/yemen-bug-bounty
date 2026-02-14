/* eslint-disable react/no-unescaped-entities */

import Hero from '@/components/Hero';
import Card from '@/components/Card';
import DefaultLayout from '@/components/DefaultLayout';

export default function FAQPage() {
    return (
        <DefaultLayout>
            <Hero title="Frequently Asked Questions" subtitle="Find answers to common questions about our bug bounty platform.">
                <div className="mt-4 text-sm text-red-300/80 ">Still have questions? <a href="mailto:contact@yemen-bug-bounty.com" className="text-red-400 hover:underline">contact@yemen-bug-bounty.com</a> or join our <a href="https://discord.gg/yemen-bug-bounty" className="text-red-400 hover:underline">Discord</a>.</div>
            </Hero>
            <section className="max-w-6xl mx-auto px-6 py-12 flex items-start gap-3 p-4 bg-red-900/10 border border-red-900/30 rounded-lg">
                <Card>
                <article className="prose prose-invert mx-auto">
                    <h2>How the platform works</h2>
                    <p>
                        Our bug bounty platform connects security researchers with organizations to identify and
                        responsibly disclose vulnerabilities. Programs list their scope, reward ranges and
                        rules; researchers submit reports which are triaged and validated by our team.
                    </p>

                    <h3>Scope & Rewards</h3>
                    <p>
                        Each program specifies what assets are in-scope, excluded vulnerabilities, and expected
                        reward ranges. Rewards depend on severity, impact and exploitability and are paid after
                        validation.
                    </p>

                    <h3>Submission Process</h3>
                    <ol>
                        <li>Create an account and review program rules.</li>
                        <li>Submit a detailed report with steps to reproduce and any PoC.</li>
                        <li>Our triage team validates and requests additional information if needed.</li>
                        <li>Once validated, a reward is determined and paid according to the program terms.</li>
                    </ol>

                    <h3>Triage & Response</h3>
                    <p>
                        Typical triage acknowledgement is within 24–72 hours. Full validation and payout times
                        vary by program but most are resolved within 2 weeks. Critical issues receive
                        expedited handling.
                    </p>

                    <h3>Privacy & Safety</h3>
                    <p>
                        We follow responsible disclosure: never publish a report without the program owner's
                        consent. We also provide options for confidential disclosures and coordinated
                        vulnerability disclosure agreements (VDAs) where required.
                    </p>

                    <h3>Common Troubleshooting</h3>
                    <details className="bg-gray-900/30 p-4 rounded">
                        <summary className="cursor-pointer font-semibold">I logged in but my dashboard shows the login page — why?</summary>
                        <p className="mt-2">Usually this means the browser isn't sending authentication cookies to our API. Ensure your browser allows cookies for this site and that any cross-origin requests include credentials. If you use a proxy or run frontend and backend on different ports, our backend must set cookies with the correct attributes and CORS must allow credentials.</p>
                    </details>

                    <details className="bg-gray-900/30 p-4 rounded">
                        <summary className="cursor-pointer font-semibold">How are payouts processed?</summary>
                        <p className="mt-2">Payouts are processed after validation. Depending on the program, payments can be manual via bank/crypto or through automated payment gateways. Check each program's payout policy for exact timing and methods.</p>
                    </details>

                    <h3>Platform Features</h3>
                    <ul>
                        <li>Managed triage and report validation.</li>
                        <li>Scope and asset management for private programs.</li>
                        <li>Integrated communication channel between researchers and program owners.</li>
                        <li>Secure file uploads and encrypted report storage.</li>
                        <li>Detailed reporting dashboard and historical activity logs.</li>
                    </ul>

                    <h3>Contact & Support</h3>
                    <p>If you need help, email <a href="mailto:support@yemen-bug-bounty.com" className="text-red-400 hover:underline">support@yemen-bug-bounty.com</a> or open a ticket via your dashboard.</p>
                </article>
                </Card>
            </section>
        </DefaultLayout>
    );
}
