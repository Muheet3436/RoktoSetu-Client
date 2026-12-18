export const metadata = { title: "Terms & Conditions | RoktoSetu", description: "The terms governing use of the RoktoSetu platform." };

const SECTIONS = [
  { title: "1. Purpose", body: "RoktoSetu connects blood donors, patients, hospitals, volunteers and contributors. The platform facilitates coordination only — it does not provide medical advice, testing, or blood products, and donations always take place at approved medical facilities." },
  { title: "2. Accounts & roles", body: "Registration creates a Donor account. Volunteer and Admin roles are assigned by the platform team and cannot be self-selected or changed by users. You are responsible for keeping your credentials secure and for the activity on your account." },
  { title: "3. Donation requests", body: "Requests must be genuine and accurate. A request may be accepted by only one donor. Donors should confirm eligibility with the hospital/medical staff before donating. Marking a completed donation as done, or cancelling when a donation will not happen, keeps the community trustworthy." },
  { title: "4. Medical disclaimer", body: "Content from the RoktoSetu assistant chatbot and community is general information only. Always consult qualified healthcare professionals for personal medical advice and eligibility decisions." },
  { title: "5. Funding", body: "Contributions are voluntary, processed securely via Stripe, and recorded only after server-side verification. Funding supports the platform's community mission and is not a purchase of blood or medical services." },
  { title: "6. Acceptable use", body: "Do not misuse accounts, post false requests, harvest donor data, or attempt to bypass security or authorization controls. Accounts that violate these terms may be blocked by administrators." },
  { title: "7. Changes", body: "We may update these terms as the platform evolves. Continued use after an update means you accept the revised terms." },
];

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-14 lg:px-8">
      <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#8D263D]">RoktoSetu</p>
      <h1 className="mt-2 text-4xl font-extrabold text-[#172B45]">Terms &amp; Conditions</h1>
      <p className="mt-3 text-[#354052]">Last updated: December 2026. By using RoktoSetu you agree to these terms.</p>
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
