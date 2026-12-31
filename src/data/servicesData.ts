// The service pages (/services and /services/:slug). Page text, search titles,
// structured data, the sitemap and llms.txt are all made from this one file.

import { MORE_SERVICES } from './moreServices'

export interface ServiceItem {
  id: string
  name: string
  text: string
  includes: string[]
}

export interface Service {
  slug: string
  /** Short name, used in the footer and in links */
  name: string
  /** Page heading: the words people search for */
  title: string
  color: string
  icon: 'strategy' | 'identity' | 'print' | 'web' | 'growth' | 'system'
  tagline: string
  metaTitle: string
  metaDescription: string
  /** Opens the page. The first sentence says who does what, so it can be quoted on its own */
  intro: string[]
  items: ServiceItem[]
  /** Project slugs from projectsData */
  work: string[]
  faqs: { question: string; answer: string }[]
}

export const SERVICES: Service[] = [
  {
    slug: 'brand-strategy',
    name: 'Brand Strategy',
    title: 'Brand Strategy',
    color: '#1E8FFF',
    icon: 'strategy',
    tagline: 'Decide what you stand for before you decide what you look like.',
    metaTitle: 'Brand Strategy Agency: Positioning, Naming & Messaging | Watermelon Branding',
    metaDescription: 'Brand strategy services from Watermelon Branding: positioning, brand naming, messaging, tone of voice, brand architecture, audits and rebranding strategy.',
    intro: [
      'Watermelon Branding is a branding agency that helps new and growing businesses with brand strategy: positioning, naming, messaging, brand architecture and rebranding.',
      'Strategy is the part of a brand nobody sees and everybody feels. It settles who you are for, why they should pick you and how you sound when you say it. With that agreed, the logo, the website and the campaigns all pull in the same direction.',
    ],
    items: [
      { id: 'brand-positioning', name: 'Brand Positioning', text: 'A clear place in the market that is yours. We look at your customers, your competitors and your strengths, then write the one idea people should remember you for.', includes: ['Positioning statement', 'Audience profiles', 'Value proposition'] },
      { id: 'brand-naming', name: 'Brand Naming', text: 'Names for companies, products and sub-brands that are easy to say, easy to remember and work in the languages your customers speak.', includes: ['Name shortlist', 'Meaning and language check', 'Tagline options'] },
      { id: 'brand-messaging', name: 'Messaging & Tone of Voice', text: 'What to say and how to say it, from your headline to your WhatsApp replies, so everyone on your team sounds like one brand.', includes: ['Key messages', 'Tone of voice guide', 'Example copy'] },
      { id: 'brand-architecture', name: 'Brand Architecture', text: 'How a parent company, its divisions and its products fit together. Useful when one business has grown into several and customers are getting confused.', includes: ['Brand structure', 'Sub-brand naming', 'Logo relationship rules'] },
      { id: 'market-research', name: 'Market & Competitor Research', text: 'A look at how others in your category present themselves, and where there is room for you to be different.', includes: ['Competitor review', 'Category patterns', 'Opportunities'] },
      { id: 'brand-audit', name: 'Brand Audit', text: 'An honest review of your current brand across print, web and social. We show what works, what holds you back and what to fix first.', includes: ['Touchpoint review', 'Consistency check', 'Priority list'] },
      { id: 'rebranding-strategy', name: 'Rebranding Strategy', text: 'A plan for changing your brand without losing the recognition you have already earned, including what to keep and how to roll it out.', includes: ['Keep or change review', 'Rollout plan', 'Launch messages'] },
    ],
    work: ['fm-group', 'remal-um-ghafa', 'emara'],
    faqs: [
      { question: 'What does a brand strategy include?', answer: 'A brand strategy usually includes your positioning, audience, value proposition, key messages and tone of voice. Depending on the project, Watermelon Branding also covers naming, brand architecture and a rollout plan.' },
      { question: 'Do I need brand strategy before a logo?', answer: 'It helps. A logo is easier to design and to agree on when everyone already knows what the brand stands for. For smaller projects we fold a short strategy stage into the identity work.' },
      { question: 'When should a company rebrand?', answer: 'Common reasons are a merger, a new market, a wider range of products, or a look that no longer matches the quality of the business. If people already recognise you, a careful refresh is often better than starting again.' },
    ],
  },
  {
    slug: 'logo-and-brand-identity',
    name: 'Logo & Identity',
    title: 'Logo Design & Brand Identity',
    color: '#8AFF24',
    icon: 'identity',
    tagline: 'A mark people recognise, and a whole look that backs it up.',
    metaTitle: 'Logo Design & Brand Identity Agency | Watermelon Branding',
    metaDescription: 'Logo design and brand identity services: custom logos, visual identity systems, bilingual Arabic, English and Malayalam logos, packaging, brand guidelines and logo refreshes.',
    intro: [
      'Watermelon Branding is a logo design and brand identity agency that has worked with restaurants, logistics companies, travel agencies, schools and security firms in India, the UAE, Qatar, Malaysia and China.',
      'We design the logo and everything that has to live with it: colours, type, packaging, signage and social media. The result is an identity that holds together from a favicon to a shopfront.',
    ],
    items: [
      { id: 'logo-design', name: 'Logo Design', text: 'A custom logo drawn for your business, with an idea behind it that you can explain in one sentence. No templates.', includes: ['Original concepts', 'Colour and one-colour versions', 'Files for print and screen'] },
      { id: 'brand-identity-design', name: 'Brand Identity Design', text: 'The complete look of your brand: logo, colours, typography, graphic shapes and image style, designed as one system.', includes: ['Colour palette', 'Typography', 'Graphic elements', 'Mockups'] },
      { id: 'bilingual-logo-design', name: 'Bilingual & Arabic Logo Design', text: 'Logos that work in two scripts with equal weight. We have designed with Arabic, English and Malayalam lettering for brands in the Gulf and Kerala.', includes: ['Matched lettering', 'Left and right reading layouts', 'Signage versions'] },
      { id: 'logo-redesign', name: 'Logo Redesign & Brand Refresh', text: 'An update for a logo that has aged, keeping the parts your customers already know.', includes: ['Existing logo review', 'Redrawn mark', 'Changeover advice'] },
      { id: 'restaurant-branding', name: 'Restaurant & Food Branding', text: 'Identities for restaurants, cafes and food brands, from the sign outside to the menu in your hand.', includes: ['Logo and wordmark', 'Menu design', 'Packaging'] },
      { id: 'packaging-design', name: 'Packaging Design', text: 'Boxes, bags, cups and labels that stand out on a shelf or a table and still look like you.', includes: ['Pack design', 'Print-ready artwork', 'Range system'] },
      { id: 'signage-stationery', name: 'Signage & Stationery', text: 'Shop signs, office signs, business cards, letterheads and ID cards that carry the identity into the real world.', includes: ['Sign designs', 'Business cards', 'Letterheads and ID cards'] },
      { id: 'brand-guidelines', name: 'Brand Guidelines', text: 'A clear guide your team and suppliers will actually use, showing how the logo, colours and type should and should not be used.', includes: ['Logo rules', 'Colour codes', 'Layout examples'] },
    ],
    work: ['krispi', 'asli-malabari', 'wonderbee'],
    faqs: [
      { question: 'What is the difference between a logo and a brand identity?', answer: 'A logo is one mark. A brand identity is the full visual system around it: colours, typography, graphic elements, packaging, signage and the rules that keep them consistent.' },
      { question: 'How long does a brand identity take?', answer: 'A full brand identity from Watermelon Branding usually takes 4 to 6 weeks, from the first conversation to the final files.' },
      { question: 'Can you design an Arabic and English logo?', answer: 'Yes. Watermelon Branding designs bilingual logos, including Arabic and English, so both scripts carry the same weight and character. Remal Um Ghafa in Al Ain, UAE is one example.' },
      { question: 'Will I own the logo?', answer: 'Yes. Once the project is complete and paid in full, all design files and rights are transferred to you.' },
    ],
  },
  {
    slug: 'print-and-editorial-design',
    name: 'Print & Editorial',
    title: 'Print & Editorial Design',
    color: '#FFC531',
    icon: 'print',
    tagline: 'Pages people keep on the desk, not in the bin.',
    metaTitle: 'Brochure, Annual Report & Print Design Agency | Watermelon Branding',
    metaDescription: 'Print and editorial design services: brochure design, annual reports, company profiles, catalogues, travel itineraries, menus, event print and magazine layout.',
    intro: [
      'Watermelon Branding designs print and editorial work, including brochures, annual reports, company profiles, catalogues and menus. Clients include the Kerala State Audit Department, Orama Holidays and the Department of Ship Technology at CUSAT.',
      'Good print does a quiet job very well: it makes a lot of information easy to read. We plan the grid, the type and the pictures around what the reader needs to find, then prepare files your printer can run without questions.',
    ],
    items: [
      { id: 'brochure-design', name: 'Brochure Design', text: 'Company, product and sales brochures with a clear story, strong pictures and room to breathe.', includes: ['Content structure', 'Page design', 'Print-ready and PDF files'] },
      { id: 'annual-report-design', name: 'Annual Report Design', text: 'Reports that turn dense figures into pages people can follow, for companies, government departments and institutions.', includes: ['Charts and tables', 'Long document layout', 'Cover design'] },
      { id: 'company-profile-design', name: 'Company Profile Design', text: 'The document you send before a meeting. We help you say what you do, show proof and look the part.', includes: ['Page plan', 'Layout', 'Digital and print versions'] },
      { id: 'travel-brochure-design', name: 'Travel Brochures & Itineraries', text: 'Destination brochures and day-by-day itineraries on one flexible layout, so new tours can be added quickly.', includes: ['Itinerary template', 'Destination pages', 'Price and detail tables'] },
      { id: 'catalogue-design', name: 'Catalogue Design', text: 'Product catalogues that are easy to browse, with a grid that stays tidy however many products you add.', includes: ['Product grid', 'Index and sections', 'Update-friendly files'] },
      { id: 'menu-design', name: 'Menu Design', text: 'Menus that match your restaurant and guide the eye to the dishes you want to sell.', includes: ['Dine-in and takeaway menus', 'Table cards', 'Print-ready files'] },
      { id: 'event-print-design', name: 'Event & Sponsorship Print', text: 'Everything an event needs on paper, including sponsorship brochures, programmes, invitations and posters.', includes: ['Sponsorship brochure', 'Invitations', 'Posters and flyers'] },
      { id: 'magazine-book-layout', name: 'Magazine & Book Layout', text: 'Typesetting and page layout for magazines, newsletters and books, in English and Malayalam.', includes: ['Page templates', 'Typesetting', 'Cover design'] },
    ],
    work: ['orama-travel-brochure', 'kerala-audit-report', 'cusat'],
    faqs: [
      { question: 'What do you need to start a brochure?', answer: 'A rough idea of the content, who will read it and when you need it. If the text is not ready, we can plan the pages first so you know exactly what to write.' },
      { question: 'Do you handle printing as well as design?', answer: 'We prepare print-ready files with the correct size, bleed and colour settings, and we can talk to your printer directly about paper and finish.' },
      { question: 'Can one design work for many brochures?', answer: 'Yes. For Orama Holidays we built one layout system that was then used across many destinations. It keeps the brand consistent and makes each new brochure faster.' },
    ],
  },
  {
    slug: 'web-design-and-development',
    name: 'Web Experiences',
    title: 'Web Design & Development',
    color: '#8B5CF6',
    icon: 'web',
    tagline: 'Websites that load fast, read clearly and look like nobody else.',
    metaTitle: 'Web Design, Development & UI/UX Agency | Watermelon Branding',
    metaDescription: 'Web design and development services: business websites, landing pages, online stores, UI/UX design, web applications, website redesign, speed and SEO setup, and support.',
    intro: [
      'Watermelon Branding designs and builds websites and digital products, including business websites, landing pages, online stores, UI/UX design and custom business applications.',
      'Because we are a branding agency first, your website grows out of your brand instead of a theme. We design it, build it, make sure people can find it and stay around after launch.',
    ],
    items: [
      { id: 'business-website-design', name: 'Business Website Design', text: 'A custom website that explains what you do in seconds and makes it easy to get in touch.', includes: ['Page planning', 'Custom design', 'Mobile-first build'] },
      { id: 'landing-page-design', name: 'Landing Page Design', text: 'One focused page for one campaign, product or offer, written and designed to get a single action.', includes: ['Page copy structure', 'Design and build', 'Form or WhatsApp link'] },
      { id: 'ecommerce-website', name: 'E-commerce Websites', text: 'Online stores that are simple to shop and simple to run, with your products and your brand at the front.', includes: ['Store design', 'Product pages', 'Payment setup'] },
      { id: 'ui-ux-design', name: 'UI/UX Design', text: 'Screens and journeys for apps and platforms, tested as clickable prototypes before anyone writes code.', includes: ['User journeys', 'Wireframes', 'Clickable prototype'] },
      { id: 'web-application-development', name: 'Web & Business Applications', text: 'Custom tools for the way you work. For Parda Palace in Dubai we made an application that manages customers and abaya measurements.', includes: ['Requirements', 'Interface design', 'Development'] },
      { id: 'website-redesign', name: 'Website Redesign', text: 'A new design for a site that has fallen behind, with your existing pages and search rankings looked after in the move.', includes: ['Site review', 'New design', 'Redirect plan'] },
      { id: 'website-speed-seo', name: 'Website Speed & SEO Setup', text: 'The technical work that helps search engines and visitors: fast pages, clean structure, titles, descriptions and sitemaps.', includes: ['Speed fixes', 'Search titles and descriptions', 'Structured data'] },
      { id: 'website-maintenance', name: 'Website Maintenance', text: 'Updates, fixes and improvements after launch, so the site keeps working while you run the business.', includes: ['Security updates', 'Content changes', 'New features'] },
    ],
    work: ['parda-palace'],
    faqs: [
      { question: 'How long does a website take?', answer: 'A custom website from Watermelon Branding typically takes 6 to 10 weeks. The time depends on the number of pages, special features and how ready the content is.' },
      { question: 'Will my website work well on phones?', answer: 'Yes. Every website is designed for phones as well as desktops, and tested at both sizes before launch.' },
      { question: 'Who owns the website and its code?', answer: 'You do. After completion and full payment, the design files, code and logins are handed over to you.' },
      { question: 'Do you offer support after launch?', answer: 'Yes. We offer support plans that cover security updates, content changes, speed and new features.' },
    ],
  },
  {
    slug: 'digital-marketing',
    name: 'Digital Marketing',
    title: 'Digital Marketing & Social Media',
    color: '#14B87A',
    icon: 'growth',
    tagline: 'Get seen by the right people, then give them a reason to stay.',
    metaTitle: 'Digital Marketing & Social Media Agency | Watermelon Branding',
    metaDescription: 'Digital marketing services: social media management, content creation, paid ads on Google and Meta, SEO, AI search optimisation, WhatsApp marketing and reporting.',
    intro: [
      'Watermelon Branding offers digital marketing for businesses that want a consistent brand and measurable results, including social media, paid ads, SEO, AI search optimisation and content creation.',
      'Marketing works harder when it looks and sounds like one brand. Our designers and marketers work together, so your posts, ads and website tell the same story.',
    ],
    items: [
      { id: 'social-media-management', name: 'Social Media Management', text: 'Planning, designing and publishing for Instagram, Facebook and LinkedIn, with a calendar you approve in advance.', includes: ['Monthly calendar', 'Post design', 'Captions and publishing'] },
      { id: 'social-media-design', name: 'Social Media Design', text: 'Post, story and cover templates that keep your feed recognisable, ready for your own team to use.', includes: ['Post templates', 'Story templates', 'Profile and cover art'] },
      { id: 'content-creation', name: 'Content Creation', text: 'Ideas, copy, graphics and short videos made for the platform they will live on.', includes: ['Content ideas', 'Graphics', 'Reels and short video'] },
      { id: 'paid-advertising', name: 'Paid Ads', text: 'Campaigns on Google, Instagram and Facebook with a clear goal, a set budget and creative that fits your brand.', includes: ['Campaign setup', 'Ad creative', 'Ongoing changes'] },
      { id: 'seo-services', name: 'SEO', text: 'Helping the right pages show up when people search for what you sell, through better structure, content and technical health.', includes: ['Keyword research', 'Page improvements', 'Content plan'] },
      { id: 'ai-search-optimisation', name: 'AI Search Optimisation (AEO & GEO)', text: 'Making your business easy for assistants such as ChatGPT, Gemini and Perplexity to read, understand and quote.', includes: ['Clear answers on pages', 'Structured data', 'Crawler access check'] },
      { id: 'whatsapp-marketing', name: 'WhatsApp & Email Marketing', text: 'Messages for people who already know you, such as offers, updates and follow-ups they have agreed to receive.', includes: ['Message design', 'Customer lists', 'Follow-up plan'] },
      { id: 'marketing-reports', name: 'Reporting', text: 'A short, plain report that shows what was done, what it achieved and what we suggest next.', includes: ['Monthly report', 'Key numbers', 'Next steps'] },
    ],
    work: ['ruhie'],
    faqs: [
      { question: 'Which social media platforms should my business use?', answer: 'The ones your customers already use. For most consumer brands that means Instagram first. For business services, LinkedIn is often more useful. We would rather run one or two well than five badly.' },
      { question: 'How long does SEO take to work?', answer: 'SEO usually takes a few months to show steady results, and nobody can honestly guarantee a first place ranking. Paid ads can bring visits sooner while SEO builds up.' },
      { question: 'What is AI search optimisation?', answer: 'It is the work of making your website easy for AI assistants to read and quote. It relies on clear answers, consistent facts about your business, structured data and pages that do not hide their text from crawlers.' },
    ],
  },
  {
    slug: 'design-systems',
    name: 'Design Systems',
    title: 'Design Systems & Brand Guidelines',
    color: '#FF5A36',
    icon: 'system',
    tagline: 'One set of parts, so everything you make still looks like you.',
    metaTitle: 'Design Systems & Brand Guidelines Agency | Watermelon Branding',
    metaDescription: 'Design system services: brand guidelines, UI component libraries, Figma design systems, icon sets, templates and multi-brand systems for growing teams.',
    intro: [
      'Watermelon Branding creates design systems and brand guidelines for growing teams, covering brand rules, UI components, icon sets and ready-made templates.',
      'As a business grows, more people make things in its name. A design system gives them the right parts and simple rules, so work gets faster and the brand stays in one piece.',
    ],
    items: [
      { id: 'brand-guideline-systems', name: 'Brand Guideline Systems', text: 'A practical guide to your logo, colours, type, images and layouts, made for daily use by staff and suppliers.', includes: ['Usage rules', 'Real examples', 'Shareable format'] },
      { id: 'ui-component-library', name: 'UI Component Library', text: 'Buttons, forms, cards and other interface parts designed once and reused across your website and apps.', includes: ['Components and states', 'Spacing and type scale', 'Handover for developers'] },
      { id: 'figma-design-system', name: 'Figma Design Systems', text: 'An organised Figma library with shared colours, text styles and components, so designers stop redrawing the same things.', includes: ['Styles and variables', 'Component library', 'Team walkthrough'] },
      { id: 'icon-set-design', name: 'Icon & Illustration Sets', text: 'A family of icons or illustrations drawn to one set of rules and unique to your brand.', includes: ['Icon grid', 'Custom set', 'SVG files'] },
      { id: 'brand-templates', name: 'Brand Templates', text: 'Editable templates for presentations, proposals, social posts and documents, so the everyday work looks designed too.', includes: ['Presentation template', 'Document template', 'Social templates'] },
      { id: 'multi-brand-systems', name: 'Multi-brand Systems', text: 'One system that holds several brands or divisions together while letting each keep its own character.', includes: ['Shared rules', 'Division colours', 'Logo lockups'] },
    ],
    work: ['fm-group', 'rajab', 'guardex'],
    faqs: [
      { question: 'What is a design system?', answer: 'A design system is a shared set of design parts and rules, such as colours, type, components and templates, that a team uses to keep everything consistent.' },
      { question: 'What is the difference between brand guidelines and a design system?', answer: 'Brand guidelines explain how the brand should look. A design system goes further and gives you the actual parts, such as components, templates and files, ready to use.' },
      { question: 'Is a design system only for large companies?', answer: 'No. A small set of templates, colours and components already saves time for a team of two or three. It can grow as you do.' },
    ],
  },
]

/** Everything else offered in an area, in groups */
export const moreServices = (s: Service) => MORE_SERVICES[s.slug] ?? []

export const serviceId = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** The main services and all the others, as one list */
export const everyService = (s: Service) => [
  ...s.items.map(({ id, name, text }) => ({ id, name, text })),
  ...moreServices(s).flatMap((g) => g.services.map(([name, text]) => ({ id: serviceId(name), name, text }))),
]

export const findService = (slug?: string) => SERVICES.find((s) => s.slug === slug)

export const WHATSAPP_NUMBER = '916282021848'

export const whatsappLink = (service: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hi Watermelon! I'm interested in ${service}. Can we talk about a project?`
  )}`
