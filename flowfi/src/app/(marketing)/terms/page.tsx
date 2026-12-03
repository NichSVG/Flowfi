import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/LegalPage";

export const metadata: Metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="2 December 2026">
      <p>
        These terms are a draft placeholder for FlowFi. FlowFi is a personal
        finance tracking and planning tool, not a bank or financial institution.
      </p>
      <h2>Using FlowFi</h2>
      <ul>
        <li>You must provide accurate account information.</li>
        <li>You are responsible for keeping your password secure.</li>
        <li>Do not use FlowFi for unlawful or abusive activity.</li>
      </ul>
      <h2>Your data</h2>
      <p>
        You retain ownership of the financial data you enter. We process it to
        provide the service, as described in our Privacy Policy.
      </p>
      <h2>Beta and paid plans</h2>
      <p>
        FlowFi is currently free during beta. After beta, new members will receive
        a 14-day free trial followed by a monthly plan. Final prices and billing
        terms will be published before paid plans begin.
      </p>
      <h2>Contact</h2>
      <p>
        Questions about these terms: <a href="mailto:hello@flowfi.id">hello@flowfi.id</a>.
      </p>
    </LegalPage>
  );
}
