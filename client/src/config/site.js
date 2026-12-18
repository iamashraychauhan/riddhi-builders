// Everything client-specific is in this one file so I don't have to hunt through pages.
// Still waiting on the client for: real email, office address and company stats.
export const SITE = {
  name: 'Riddhi Builders',
  shortName: 'Riddhi',
  tagline: 'Homes built to last generations',
  phone: '+91 70702 06047',
  phoneHref: 'tel:+917070206047',
  whatsapp: '917070206047', // wa.me wants digits only, country code first
  email: 'info@riddhibuilders.in', // TODO: confirm with client
  address: 'Site office, Wardha Road, Nagpur, Maharashtra', // TODO: confirm with client
  mapQuery: 'Wardha Road, Nagpur',
  hours: 'Mon – Sat, 10:00 AM – 7:00 PM',
  url: 'https://riddhi-builders.netlify.app',
  credit: { label: 'iamashraychauhan', url: 'https://ashraychauhan.netlify.app/' },
  social: {
    instagram: '#',
    facebook: '#',
    youtube: '#',
  },
  // placeholder numbers until the client confirms the real ones
  stats: [
    { value: 15, suffix: '+', label: 'Years of building' },
    { value: 1200, suffix: '+', label: 'Families moved in' },
    { value: 18, suffix: '', label: 'Projects delivered' },
    { value: 25, suffix: ' L', label: 'Sq.ft constructed' },
  ],
};

export const NAV = [
  { to: '/', label: 'Home' },
  { to: '/projects', label: 'Projects' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/blog', label: 'Guides' },
  { to: '/contact', label: 'Contact' },
];
