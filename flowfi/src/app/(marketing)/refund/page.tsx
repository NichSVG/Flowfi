import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/LegalPage";

export const metadata: Metadata = { title: "Refund Policy" };

export default function RefundPage() {
  return (
    <LegalPage title="Refund Policy" updated="2 December 2026">
      <p>
        FlowFi is currently free during beta, so no payments are being collected
        yet. This policy will be finalized before monthly plans launch.
      </p>
      <h2>Planned approach</h2>
      <ul>
        <li>A 14-day free trial before the first monthly charge.</li>
        <li>Clear cancellation controls in the billing page.</li>
        <li>A refund window for accidental or duplicate charges.</li>
      </ul>
      <h2>Contact</h2>
      <p>
        Billing questions: <a href="mailto:hello@flowfi.id">hello@flowfi.id</a>.
      </p>
    </LegalPage>
  );
}
