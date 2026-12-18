import useSeo from '../hooks/useSeo.js';
import { PageHero } from '../components/Bits.jsx';
import { SITE } from '../config/site.js';

// Starter policy text - the client's lawyer/CA should check it before launch.
export default function Privacy() {
  useSeo({ title: 'Privacy policy', description: `How ${SITE.name} collects and uses the information you share on this website.`, path: '/privacy-policy' });

  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy policy & disclaimer" />
      <section className="section section--tight">
        <div className="container prose prose--narrow">
          <p><em>Last updated: {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</em></p>

          <h2>What we collect</h2>
          <p>When you send an enquiry or book a site visit, we collect the details you enter: your name, mobile number, and optionally your email address, budget, preferred visit date and message. We do not ask for payment details on this website.</p>

          <h2>How we use it</h2>
          <ul>
            <li>To call, email or message you on WhatsApp about the project or service you asked about</li>
            <li>To schedule and confirm site visits</li>
            <li>To share brochures, cost sheets and project updates you request</li>
          </ul>
          <p>We do not sell your information. We share it only with our own sales team and, where you ask for loan help, with the bank or housing finance company you choose.</p>

          <h2>How long we keep it</h2>
          <p>We keep enquiry records only as long as needed to respond and follow up, or as required by law. You can ask us to delete your details at any time.</p>

          <h2>Cookies and third-party services</h2>
          <p>This website uses embedded Google Maps to show project locations, and may load fonts from Google Fonts. These services may set their own cookies under their own privacy policies.</p>

          <h2>Your choices</h2>
          <p>To access, correct or delete your information, or to stop receiving calls and messages, contact us at <a href={`mailto:${SITE.email}`}>{SITE.email}</a> or {SITE.phone}.</p>

          <h2>Project information disclaimer</h2>
          <p>Images, floor plans, specifications, amenities and prices on this website are indicative and for illustration only. They do not form part of any offer or contract. Please refer to the agreement for sale and the project's registration on the MahaRERA or MPRERA website for final, binding details. Prices exclude stamp duty, registration charges and GST unless stated otherwise.</p>
        </div>
      </section>
    </>
  );
}
