// Pages for the places we work in and the work people there search for.
// Only real clients and real facts: Google treats copied place pages as spam.

export interface Area {
  slug: string
  /** Short name for the footer */
  name: string
  title: string
  tagline: string
  color: string
  metaTitle: string
  metaDescription: string
  /** For structured data */
  places: string[]
  intro: string[]
  reasons: { title: string; text: string }[]
  /** Project slugs from projectsData */
  work: string[]
  faqs: { question: string; answer: string }[]
  /** What we did in a few projects. Keep to facts from projectsData */
  stories?: { slug: string; client: string; title: string; text: string }[]
  steps?: { title: string; text: string }[]
  /** Journal slugs */
  guides?: string[]
}

export const ADDRESS = { locality: 'Valayam', district: 'Kozhikode', region: 'Kerala', postcode: '673517' }

export const AREAS: Area[] = [
  {
    slug: 'branding-agency-in-kozhikode',
    name: 'Kozhikode',
    title: 'Branding Agency in Kozhikode',
    tagline: 'Logos, print, websites and marketing from a team in Valayam, near Vatakara.',
    color: '#8AFF24',
    metaTitle: 'Branding Agency in Kozhikode (Calicut) | Watermelon Branding',
    metaDescription: 'Watermelon Branding is a branding agency in Valayam, Kozhikode. Logo design, brand identity, brochures, websites and marketing for Calicut, Vatakara and Nadapuram.',
    places: ['Kozhikode', 'Vatakara', 'Nadapuram', 'Valayam'],
    intro: [
      'Watermelon Branding is a branding agency in Valayam, in the north of Kozhikode district. We design logos, brand identities, menus, brochures and websites for businesses in Calicut, Vatakara, Nadapuram and beyond.',
      'You get a team close enough to meet and used to working for clients abroad. Our work has gone to the UAE, Qatar, Malaysia and China, and the same care goes into a shop sign in your own town.',
    ],
    reasons: [
      { title: 'Restaurants and shops', text: 'A logo, menu, sign and packaging that work together. For Asli Malabari we took Malabar food culture to a restaurant in Malaysia.' },
      { title: 'New businesses', text: 'Start with a name, a logo and the few pieces you need for opening day. Add the rest as you grow.' },
      { title: 'Family businesses with a long history', text: 'We refresh an old logo without losing the customers who already know it, as we did for Remal Um Ghafa after 20 years of trading.' },
      { title: 'Malayalam, English and Arabic', text: 'Lettering and layouts that feel natural in each language, for customers here and in the Gulf.' },
    ],
    work: ['asli-malabari', 'krispi', 'wonderbee'],
    stories: [
      { slug: 'asli-malabari', client: 'Asli Malabari', title: 'Malabar food, in Malaysia', text: 'Asli Malabari serves traditional Malabar food to guests in Malaysia. We drew a logo that looks like Kerala at first glance, with the roofline of a traditional house above the name, and designed the menu so dishes are easy to find for people who grew up with them and people who did not.' },
      { slug: 'krispi', client: 'Krispi', title: 'A fried chicken brand with bite', text: 'Krispi needed to stand out on a busy street and in a delivery app. We cut the letters with sharp angles so the name itself looks crunchy, hid a chicken inside it, and carried the same look onto takeaway boxes, wrapping paper and the shop sign.' },
      { slug: 'wonderbee', client: 'Wonderbee', title: 'A bee inside the letter മ', text: 'Wonderbee wanted a mark that felt Malayalam and friendly at the same time. After a month of sketches we found it: a small bee sitting inside the letter മ. It works as a full logo and as a single symbol.' },
    ],
    steps: [
      { title: 'Talk', text: 'Message us on WhatsApp or meet us. We ask who your customers are, where they will see your name, and what has to be ready by opening day.' },
      { title: 'Agree', text: 'You get a list of exactly what will be made, with a price, before any design starts.' },
      { title: 'Design', text: 'You see the logo where people will really meet it: on a sign, a menu, a box or a phone screen. Then you give your comments and we refine it.' },
      { title: 'Hand over', text: 'You receive files for your printer and sign maker, and for WhatsApp and Instagram, so you never have to ask for the logo again.' },
    ],
    guides: ['logo-design-in-kozhikode-what-you-should-get', 'website-design-company-in-calicut-what-to-ask', 'get-your-kerala-business-on-google-maps', 'restaurant-brand-identity-memorable', 'choosing-brand-colours-strategy', 'rebrand-without-losing-recognition'],
    faqs: [
      { question: 'Where is Watermelon Branding located?', answer: 'Watermelon Branding is in Valayam, Kozhikode district, Kerala 673517. Please message on WhatsApp before you visit so the right person is there to meet you.' },
      { question: 'Do you work with businesses in Vatakara and Nadapuram?', answer: 'Yes. Both are close to us, so we can meet in person. We also work with clients in Kozhikode city and across Kerala.' },
      { question: 'What should I have ready before we talk?', answer: 'Your business name, what you sell, who buys it and the date you need things by. Photos of your shop or product help. If you already have a logo, send it, even if you plan to change it.' },
      { question: 'Can you design in Malayalam?', answer: 'Yes. We design logos, menus, signs and brochures in Malayalam, English and Arabic. The Wonderbee logo is built from the Malayalam letter മ.' },
      { question: 'How do I start a project?', answer: 'Send a WhatsApp message to +91 6282021848 with your business name and what you need. We will reply with a few questions, then a clear plan and price.' },
    ],
  },
  {
    slug: 'branding-agency-in-kerala',
    name: 'Kerala',
    title: 'Branding Agency in Kerala',
    tagline: 'Brand strategy, identity, print and web for companies and institutions across the state.',
    color: '#FFC531',
    metaTitle: 'Branding Agency in Kerala: Logo, Print & Web | Watermelon Branding',
    metaDescription: 'A branding agency in Kerala for logo design, brand identity, annual reports, brochures and websites. Work includes the Kerala State Audit Department and CUSAT.',
    places: ['Kerala'],
    intro: [
      'Watermelon Branding is a branding agency in Kerala that has designed for the Kerala State Audit Department, the Department of Ship Technology at CUSAT and private companies in several countries.',
      'We handle strategy, logo, print and website in one team, so you do not have to explain your business four times or join up the pieces yourself.',
    ],
    reasons: [
      { title: 'Government and institutions', text: 'Annual reports and publications that are clear, correct and easy to read. We designed the Kerala State Audit Department’s annual report.' },
      { title: 'Colleges and events', text: 'Sponsorship brochures, invitations and programmes on tight dates, such as the Anchorage ’26 print set for CUSAT.' },
      { title: 'Brands with a Kerala story', text: 'Identities rooted in the place without the usual clichés. The Wonderbee mark joins the Malayalam letter മ with a bee.' },
      { title: 'Travel companies', text: 'Brochures and itineraries on one flexible layout, like the system we made for Orama Holidays.' },
    ],
    work: ['kerala-audit-report', 'cusat', 'wonderbee'],
    stories: [
      { slug: 'kerala-audit-report', client: 'Kerala State Audit', title: 'A state audit people can read', text: 'The Kerala State Audit Department’s annual report is full of figures and has to follow official rules. We kept every requirement and gave the pages a clear grid, open space and tidy tables, so a dense official document became one that is comfortable to read.' },
      { slug: 'cusat', client: 'Anchorage ’26', title: 'A full print set before the fest', text: 'The Department of Ship Technology at CUSAT needed several pieces quickly for its annual fest, Anchorage ’26. We made a sponsorship brochure, an event guide and a formal alumni invitation in one shared maritime style, ready in time for the official release by V.D. Satheesan.' },
      { slug: 'orama-travel-brochure', client: 'Orama Holidays', title: 'One layout, many destinations', text: 'Orama Holidays sells tours to many places and did not want to start a new brochure each time. We designed one calm layout for itineraries, photos and daily plans, then used the same system across dozens of tour packages.' },
    ],
    steps: [
      { title: 'Understand', text: 'We start with your audience, your competitors and the approvals your organisation needs, so nothing has to be undone later.' },
      { title: 'Agree', text: 'You get a written list of what will be made, the dates and the price before any design starts.' },
      { title: 'Design', text: 'One team works on the identity, print and website together. You review real pages and real uses, not only a logo on white.' },
      { title: 'Deliver', text: 'Print files are checked for the press, web files go to your developer or ours, and a guide shows your staff how to use everything.' },
    ],
    guides: ['how-to-choose-a-branding-agency-in-kerala', 'packaging-design-in-kerala-before-you-print', 'complete-guide-brochure-design-marketing', 'brand-guidelines-teams-actually-use', 'rebrand-without-losing-recognition'],
    faqs: [
      { question: 'How do I choose a branding agency in Kerala?', answer: 'Look at finished work for businesses like yours, ask who will actually do the design, check that you will own the files, and make sure strategy, design and website can work together. A good agency will also tell you what you do not need.' },
      { question: 'How much does branding cost in Kerala?', answer: 'It depends on what is included. A single logo costs far less than a full identity with packaging, signs and a website. Tell us what you need and we will give you a price before any work begins.' },
      { question: 'Do you work with government departments and colleges?', answer: 'Yes. Our work includes the annual report of the Kerala State Audit Department and the Anchorage ’26 print set for the Department of Ship Technology at CUSAT.' },
      { question: 'Do you only work with companies in Kozhikode?', answer: 'No. We are based in Kozhikode district and work with clients across Kerala, the rest of India and abroad, by video call and WhatsApp.' },
    ],
  },
  {
    slug: 'branding-agency-for-uae',
    name: 'UAE',
    title: 'Branding for UAE Businesses',
    tagline: 'Identities for trading, retail and logistics companies from Al Ain to Dubai.',
    color: '#1E8FFF',
    metaTitle: 'Branding & Logo Design for UAE Businesses | Watermelon Branding',
    metaDescription: 'Branding and logo design for businesses in Dubai, Al Ain and across the UAE, by a Kerala agency. Clients include Remal Um Ghafa, Emara Logistics and Parda Palace.',
    places: ['Dubai', 'Al Ain', 'United Arab Emirates'],
    intro: [
      'Watermelon Branding designs for UAE businesses from its base in Kerala, India. Clients include Remal Um Ghafa in Al Ain, Emara Logistics and Parda Palace in Dubai.',
      'We do not have an office in the UAE. You work with the designers directly, by call and WhatsApp, during your own working day. The time difference is only an hour and a half.',
    ],
    reasons: [
      { title: 'Trading and retail', text: 'Bold marks that read from across the road. We refreshed Remal Um Ghafa in Al Ain after more than 20 years in the same place.' },
      { title: 'Logistics', text: 'An identity that works on vehicles, paperwork and websites, such as our work for Emara, which moves goods between China and the UAE.' },
      { title: 'Boutiques and custom software', text: 'For Parda Palace in Dubai we built an application that keeps customer measurements and abaya orders in one place.' },
      { title: 'Arabic and English together', text: 'Two scripts, planned together from the first sketch, on signs, packs and documents.' },
    ],
    work: ['remal-um-ghafa', 'emara', 'parda-palace'],
    faqs: [
      { question: 'Can an agency in India brand a UAE company?', answer: 'Yes. Watermelon Branding already works with companies in Dubai and Al Ain. Meetings happen by video call, and files are prepared for your local printer or sign maker.' },
      { question: 'Do you design Arabic and English logos?', answer: 'Yes. We design both scripts as one mark. We ask a native Arabic reader on your side to approve the wording before anything is printed.' },
      { question: 'Do you have an office in Dubai?', answer: 'No. We are based in Kerala, India, and work with UAE clients remotely.' },
    ],
  },
  {
    slug: 'branding-agency-for-qatar',
    name: 'Qatar',
    title: 'Branding for Qatar Businesses',
    tagline: 'Clear, confident identities for companies that have to earn trust quickly.',
    color: '#FF5A36',
    metaTitle: 'Branding & Logo Design for Qatar Businesses | Watermelon Branding',
    metaDescription: 'Logo design and branding for companies in Doha and across Qatar, by a Kerala agency. See how Watermelon Branding designed the Guardex Security identity.',
    places: ['Doha', 'Qatar'],
    intro: [
      'Watermelon Branding designs logos and brand identities for companies in Qatar. Our work there includes Guardex, a security company whose mark joins the letter G with a shield.',
      'We work from Kerala, India, two and a half hours ahead of Doha, so there is usually something new to look at when your day starts.',
    ],
    reasons: [
      { title: 'Security and services', text: 'Marks that look dependable on a uniform, a vehicle and a contract. Guardex uses maroon and white, colours people in Qatar know well.' },
      { title: 'New companies', text: 'Logo, stationery, company profile and website ready together, so your first meeting goes well.' },
      { title: 'Company profiles', text: 'Clear documents for tenders and introductions, in English or in Arabic and English.' },
      { title: 'Direct contact', text: 'You speak to the people doing the design. No long chain in the middle.' },
    ],
    work: ['guardex'],
    faqs: [
      { question: 'Have you worked with companies in Qatar?', answer: 'Yes. Watermelon Branding designed the brand identity for Guardex, a security services company in Qatar.' },
      { question: 'How do we work together from Qatar?', answer: 'By video call and WhatsApp. You see the work at each stage, give your comments, and receive files ready for your printer, sign maker or web team.' },
    ],
  },
  {
    slug: 'arabic-english-logo-design',
    name: 'Arabic & English logos',
    title: 'Arabic & English Logo Design',
    tagline: 'One brand, two scripts, neither one an afterthought.',
    color: '#8B5CF6',
    metaTitle: 'Arabic & English Logo Design (Bilingual) | Watermelon Branding',
    metaDescription: 'Bilingual logo design in Arabic and English for Gulf brands: matched lettering, right-to-left layouts and signage versions, by Watermelon Branding.',
    places: ['United Arab Emirates', 'Qatar', 'India'],
    intro: [
      'Watermelon Branding designs bilingual logos in Arabic and English for businesses in the Gulf and India. Both scripts are drawn together, so they share the same weight, rhythm and character.',
      'Most bilingual logos are an English logo with Arabic added at the end, and it shows. Arabic is read from right to left, its letters join, and it sits differently on the line. We plan for that from the first sketch. The Remal Um Ghafa sign in Al Ain is one example.',
    ],
    reasons: [
      { title: 'Matched weight', text: 'Stroke thickness and size are balanced by eye, so neither script looks louder than the other.' },
      { title: 'Layouts that work both ways', text: 'Side by side, stacked and single-script versions, for signs, packs, apps and social profiles.' },
      { title: 'Checked by readers', text: 'A native Arabic reader on your side approves the wording and spelling before the final files are made.' },
      { title: 'Ready for signs', text: 'Clean outlines and clear spacing rules for sign makers, printers and vehicle graphics.' },
    ],
    work: ['remal-um-ghafa'],
    faqs: [
      { question: 'What is a bilingual logo?', answer: 'A bilingual logo shows one brand name in two languages, such as Arabic and English, designed to work together or separately.' },
      { question: 'Should the Arabic be a translation or the same name?', answer: 'Usually the name is written by sound in Arabic letters, so people say it the same way. Descriptive words, such as “trading” or “restaurant”, are translated.' },
      { question: 'Can you add Arabic to our existing logo?', answer: 'Yes. We draw Arabic lettering to suit the logo you already have, then set the spacing and layouts for using the two together.' },
    ],
  },
]

export const findArea = (slug: string) => AREAS.find((a) => a.slug === slug)
