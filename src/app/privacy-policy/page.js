export const metadata = { title: "Privacy Policy | RoktoSetu", description: "How RoktoSetu collects, uses and protects your information." };

const SECTIONS = [
  { title: "Information we collect", body: "Account information (name, email, blood group, district, upazila, optional avatar), donation requests you create or accept, funding contributions, contact-form messages, and technical data needed for secure sign-in (session/JWT). We never collect passwords in plain text — authentication is handled by BetterAuth." },
  { title: "How we use information", body: "To operate donor search, donation request coordination, funding records and platform security; to show your donor card (name, blood group, district, upazila, contact email) to authenticated users searching for donors; and to respond to contact messages. Donor contact details are only visible to logged-in users." },
  { title: "What we never do", body: "We never sell personal data, expose passwords or authentication internals, or publish donor details to unauthenticated visitors or search engines." },
  { title: "Payments", body: "Contributions are processed by Stripe. Card details never touch our servers. We store only the transaction reference, amount, contributor name/email and date of verified payments." },
  { title: "Your control", body: "You can update your profile (name, blood group, location, avatar) at any time from your dashboard. Email addresses cannot be changed in-app. To request account deletion, contact us using the details in the footer." },
  { title: "Security", body: "Protected APIs require verified JWTs, role-based authorization and ownership checks. Secrets (database, payment, upload and AI keys) are stored server-side only." },
];

export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-14 lg:px-8">
      <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#8D263D]">RoktoSetu</p>
      <h1 className="mt-2 text-4xl font-extrabold text-[#172B45]">Privacy Policy</h1>
      <p className="mt-3 text-[#354052]">Last updated: December 2026. This policy explains what RoktoSetu collects and why.</p>
      <div className="mt-8 space-y-6">
        {SECTIONS.map((s) => (
          <section key={s.title} className="surface rounded-3xl p-6 sm:p-8">
            <h2 className="text-xl font-extrabold text-[#172B45]">{s.title}</h2>
            <p className="mt-2 leading-relaxed text-[#354052]">{s.body}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
