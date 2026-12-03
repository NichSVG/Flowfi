import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/LegalPage";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="2 December 2026">
      <p>
        This is a draft placeholder. It describes the categories of data FlowFi
        expects to process and must be reviewed before launch.
      </p>
      <h2>Data we collect</h2>
      <ul>
        <li>Account information such as name, email, and hashed password.</li>
        <li>Financial data you choose to enter, such as transactions and budgets.</li>
        <li>Basic usage and security logs needed to operate the service.</li>
      </ul>
      <h2>How we use data</h2>
      <p>
        We use your data to provide the service, secure your account, and improve
        the product. We do not sell your personal data.
      </p>
      <h2>Service providers</h2>
      <p>
        We may use hosting, database, email, and AI providers to operate FlowFi.
        The final policy will list these providers and their data-processing terms.
      </p>
      <h2>Your choices</h2>
      <p>
        You can delete your account from the Profile page. For data requests,
        contact <a href="mailto:hello@flowfi.id">hello@flowfi.id</a>.
      </p>
    </LegalPage>
  );
}
