/*
 * EDIT THIS FILE to personalise the site.
 * Change your name, contact details and About text here.
 */
const SITE = {
  // Wordmark in the header/footer (a coloured dot is added after it) and the browser-tab name.
  logoText: 'khurram',
  brand: 'Muhammad Khurram Shahzad',
  owner: 'Muhammad Khurram Shahzad',
  role: 'Agentic AI engineer: AI automation and voice AI',

  // Home page line under the search bar. Set to '' to hide it.
  intro: 'Browse case studies by tool and use case: n8n automations and AI agents.',
  // One line under the logo in the footer.
  tagline: 'Voice AI agents, n8n workflows and AI assistants that take repetitive work off your team.',

  // ---- Contact details ----
  email: 'prince.khurram.dev@gmail.com',
  whatsapp: '+92 349 2260296',           // shown as text
  whatsappLink: 'https://wa.me/923492260296', // digits only after wa.me/
  // No booking page yet, so "Book a call" opens WhatsApp with a ready-made message. Swap in a Calendly link later.
  bookingUrl: 'https://wa.me/923492260296?text=Hi%2C%20I%27d%20like%20to%20book%20a%2030-minute%20call.',
  hireUrl: '#/contact', // where "Hire me" goes
  location: 'Pakistan',
  workRegions: 'clients worldwide',
  replyTime: 'within one working day',
  availability: 'Open to new projects',

  socials: [
    { label: 'GitHub', icon: 'github', href: 'https://github.com/princekhurramdev' },
  ],

  // Small trust line under page headings.
  trust: ['Voice AI', 'n8n automation', 'Agentic AI'],

  // ---- About page (taken from github.com/princekhurramdev) ----
  about: {
    // Portrait at the top of the About page (square images). Set to null to hide it.
    photo: { src: 'images/khurram-600.webp', large: 'images/khurram-1100.webp', alt: 'Portrait of Muhammad Khurram Shahzad in a navy suit and tie' },
    headline: 'About Muhammad Khurram Shahzad, Agentic AI Engineer',
    summary: 'I turn repetitive business tasks into AI systems: voice agents that answer calls, workflows that follow up on leads, and assistants that answer from your own documents.',
    whoIAm: 'I’m an AI automation and voice AI specialist. I design, build and set up AI agents and automations, from the first phone call through to updating your CRM, booking the appointment and following up.',
    experience: 'One project you can look at is my [LangGraph AI chatbot and news summarizer](#/case/langgraph-agentic-chatbot-news). The [code is on GitHub](https://github.com/princekhurramdev/langgraph-chatbot).',
    services: [
      'Voice AI agents: answering incoming calls, calling new leads and booking appointments.',
      'Workflow automation: n8n workflows that connect your apps, with retries and alerts.',
      'CRM and sales: GoHighLevel pipelines, SMS and email follow-ups, and reminders.',
      'AI agents: LangGraph agents that use tools and ask a person before important steps.',
      'MCP integrations: giving AI models secure access to your CRM, spreadsheets and APIs.',
      'Document assistants: answers from your own files and website, with sources.',
    ],
    process: [
      'Discover: we map how the work is done today and find where it gets stuck.',
      'Design: I plan the agent, its tools and what happens when something fails.',
      'Build: I build it, test it with real data and improve it.',
      'Run: I monitor it, set up alerts and keep making it better.',
    ],
    stack: ['LangGraph', 'LangChain', 'MCP', 'OpenAI', 'RAG', 'Vapi', 'Retell AI', 'Twilio', 'n8n', 'GoHighLevel', 'Google Sheets', 'Slack', 'Gmail', 'Python', 'FastAPI', 'Streamlit', 'Docker'],
  },

  footer: 'Click any category to browse its case studies.',
};
