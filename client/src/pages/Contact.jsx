import useSeo from '../hooks/useSeo.js';
import EnquiryForm from '../components/EnquiryForm.jsx';
import Icon from '../components/Icon.jsx';
import { Reveal, Stagger, StaggerItem } from '../components/Motion.jsx';
import { PageHero } from '../components/Bits.jsx';
import { SITE } from '../config/site.js';
import IMG from '../data/images.js';

export default function Contact() {
  useSeo({
    title: 'Contact',
    description: 'Contact Riddhi Builders to book a site visit, get a cost sheet or ask about home loans. Call, WhatsApp or send an enquiry.',
    path: '/contact',
  });

  const cards = [
    { icon: 'phone', title: 'Call us', value: SITE.phone, href: SITE.phoneHref },
    { icon: 'whatsapp', title: 'WhatsApp', value: 'Chat with sales', href: `https://wa.me/${SITE.whatsapp}` },
    { icon: 'mail', title: 'Email', value: SITE.email, href: `mailto:${SITE.email}` },
    { icon: 'clock', title: 'Office hours', value: SITE.hours },
  ];

  return (
    <>
      <PageHero eyebrow="Get in touch" title="Let's find your next address" text="Book a site visit, ask for a cost sheet, or just talk it through with our team." image={IMG.meeting} />

      <section className="section section--tight">
        <div className="container">
          <Stagger className="contact-cards">
            {cards.map((c) => (
              <StaggerItem key={c.title}>
                {c.href ? (
                  <a className="contact-card" href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                    <Icon name={c.icon} size={24} />
                    <small>{c.title}</small>
                    <strong>{c.value}</strong>
                  </a>
                ) : (
                  <div className="contact-card">
                    <Icon name={c.icon} size={24} />
                    <small>{c.title}</small>
                    <strong>{c.value}</strong>
                  </div>
                )}
              </StaggerItem>
            ))}
          </Stagger>

          <div className="contact-grid">
            <Reveal className="contact-form-card">
              <EnquiryForm title="Send us an enquiry" />
            </Reveal>
            <Reveal delay={0.15} className="contact-map">
              <iframe
                title="Riddhi Builders office location"
                src={`https://www.google.com/maps?q=${encodeURIComponent(SITE.mapQuery)}&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="contact-address">
                <Icon name="pin" size={20} />
                <div>
                  <strong>Site office</strong>
                  <p>{SITE.address}</p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
