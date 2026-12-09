/*
 * ALL SITE CONTENT LIVES HERE.
 *
 * GROUPS      = the headings on the home page (in order).
 * CATEGORIES  = the cards under each heading. Each category gets its own page (#/tag/<slug>).
 * CASE_STUDIES = your projects. Each one is tagged with one or more category slugs and
 *                gets its own page (#/case/<id>).
 *
 * Logos: `logo` is a Simple Icons slug (https://simpleicons.org), `logoFile` is an image you put
 * in the images/ folder. If a logo fails to load, the `icon` emoji is shown instead.
 */

const GROUPS = [
  { key: 'automation', title: 'Automation Platforms' },
  { key: 'ai', title: 'AI Agents' },
];

const CATEGORIES = [
  { slug: 'n8n', group: 'automation', icon: '🔗', logo: 'n8n', name: 'n8n Automations', short: 'Workflows that connect your apps and AI, end to end', description: 'Behind-the-scenes workflows that connect your apps and AI models so work moves on its own, no manual steps.' },

  { slug: 'ai-agents', group: 'ai', icon: '🤖', tint: 'violet', name: 'AI Agents', short: 'Agents that take repetitive tasks off your plate', description: 'General-purpose AI agents you can point at almost any repetitive task to take it off your plate.' },
  { slug: 'ai-whatsapp', group: 'ai', icon: '💬', logo: 'whatsapp', name: 'AI Agents for WhatsApp', short: 'Customer chat, orders and support on WhatsApp', description: 'AI that chats with customers directly on WhatsApp: answering questions and taking orders automatically.' },
  { slug: 'voice-agents', group: 'ai', icon: '📞', tint: 'teal', name: 'AI Voice Agents', short: 'Phone agents that qualify leads and book calls', description: 'AI that answers and makes phone calls: qualifying leads, booking appointments and handling support.' },
  { slug: 'ecommerce-agents', group: 'ai', icon: '🛒', tint: 'orange', name: 'AI Agents for Ecommerce', short: 'Store chat, cart recovery and order updates', description: 'AI built for online stores: automating customer chats, order updates and daily operations.' },
];

/*
 * A case study's `content` is a list of blocks, drawn top to bottom. Block types:
 *   { type: 'p', text }                       paragraph (supports **bold**, *italic*, `code`, [link](https://…))
 *   { type: 'heading', text }                 section heading
 *   { type: 'subheading', text }              smaller heading
 *   { type: 'list', items: [...] }            bullet list ("Term: explanation" items get a bold term)
 *   { type: 'olist', items: [...] }           numbered list
 *   { type: 'stats', items: [{ value, label }] }
 *   { type: 'callout', icon, tone, text }     tone: default | green | blue | yellow | red | gray
 *   { type: 'img', file, caption }            image (click to enlarge)
 *   { type: 'table', headers: [...], rows: [[...]] }
 *   { type: 'code', text }
 *   { type: 'quote', text, attribution }
 *   { type: 'video', url }                    YouTube / Loom / Vimeo embed link
 *   { type: 'divider' }
 *
 * Optional fields on a case study: `tools` (shown as "Works with" chips), `icon` (emoji above the
 * title), `cover` (image across the top), `links` ([{ label, href }] buttons such as a live demo).
 */

// Builds the standard placeholder write-up so every case study page shows the full structure.
// Replace `content: placeholderContent(...)` with your own blocks when you write the real story.
function placeholderContent(topic) {
  return [
    { type: 'callout', icon: '✏️', tone: 'yellow', text: '**Placeholder case study.** Replace this text in `js/data.js` with the real story of this project.' },
    { type: 'stats', items: [
      { value: '00 h', label: 'Saved per week (placeholder)' },
      { value: '00%', label: 'Fewer manual errors (placeholder)' },
      { value: '00 days', label: 'From kickoff to live (placeholder)' },
    ] },
    { type: 'heading', text: 'The problem' },
    { type: 'p', text: `PLACEHOLDER: Describe how the client handled ${topic} before. Who did the work by hand, how long it took each week, and what went wrong because of it.` },
    { type: 'heading', text: 'The solution' },
    { type: 'p', text: 'PLACEHOLDER: One or two sentences on what you built and how it fits into the client’s day.' },
    { type: 'list', items: [
      'Trigger: what starts the automation (a form, a new email, a schedule…).',
      'Processing: what happens to the data, including any AI step.',
      'Human check: where a person approves or reviews, if anywhere.',
      'Output: where the result ends up (CRM, Slack, Sheet, email…).',
    ] },
    { type: 'img', file: 'images/placeholder.svg', caption: 'PLACEHOLDER: workflow screenshot or diagram' },
    { type: 'heading', text: 'How it works, step by step' },
    { type: 'olist', items: [
      'PLACEHOLDER: first step.',
      'PLACEHOLDER: second step.',
      'PLACEHOLDER: third step.',
    ] },
    { type: 'heading', text: 'Tech stack' },
    { type: 'table', headers: ['Part', 'Tool', 'Why'], rows: [
      ['Orchestration', 'PLACEHOLDER', 'PLACEHOLDER'],
      ['AI model', 'PLACEHOLDER', 'PLACEHOLDER'],
      ['Data store', 'PLACEHOLDER', 'PLACEHOLDER'],
    ] },
    { type: 'heading', text: 'Results' },
    { type: 'list', items: [
      'PLACEHOLDER: a measurable result.',
      'PLACEHOLDER: another result.',
    ] },
    { type: 'quote', text: 'PLACEHOLDER: a short quote from the client about the result.', attribution: 'Client name, Role, Company (placeholder)' },
  ];
}

const CASE_STUDIES = [
  // ---- A full example showing every block type. Copy it as a template. ----
  {
    id: 'example-case-study-template',
    icon: '📘',
    title: 'Example Case Study (Template): Every Block Type',
    description: 'A sample page that shows every content block you can use: stats, callouts, lists, tables, images, code, video and quotes. Copy it to write a real case study.',
    tags: ['n8n', 'ai-agents'],
    tools: ['n8n', 'OpenAI', 'Google Sheets', 'Slack'],
    links: [
      { label: 'Live demo', href: 'https://example.com' }, // PLACEHOLDER
      { label: 'Watch walkthrough', href: 'https://www.youtube.com/' }, // PLACEHOLDER
    ],
    content: [
      { type: 'callout', icon: '💡', tone: 'blue', text: 'This page is a **template**. Open `js/data.js`, copy this whole entry, give it a new `id`, and replace the text.' },
      { type: 'stats', items: [
        { value: '12 h', label: 'Saved every week' },
        { value: '3 min', label: 'Average response time' },
        { value: '98%', label: 'Accuracy after review' },
      ] },
      { type: 'heading', text: 'The problem' },
      { type: 'p', text: 'Write two or three short paragraphs. You can use **bold**, *italic*, `inline code` and [links](https://example.com).' },
      { type: 'heading', text: 'The solution' },
      { type: 'list', items: [
        'Intake: new requests arrive from a web form and an inbox.',
        'Classification: an AI step sorts each request and scores its confidence.',
        'Review: anything below 80% confidence goes to a person in Slack.',
        'Delivery: approved results are written to Google Sheets.',
      ] },
      { type: 'img', file: 'images/placeholder.svg', caption: 'Workflow overview (click the image to enlarge)' },
      { type: 'subheading', text: 'Step by step' },
      { type: 'olist', items: ['The form is submitted.', 'The workflow enriches the data.', 'The AI step classifies it.', 'The result is saved and the team is notified.'] },
      { type: 'heading', text: 'Tech stack' },
      { type: 'table', headers: ['Part', 'Tool', 'Why'], rows: [
        ['Orchestration', 'n8n (self-hosted)', 'Full control, no per-task pricing'],
        ['AI model', 'OpenAI', 'Fast and cheap for classification'],
        ['Storage', 'Google Sheets', 'The team already works there'],
      ] },
      { type: 'subheading', text: 'Prompt used' },
      { type: 'code', text: 'You are a classifier. Return JSON: {"category": string, "confidence": 0-1}' },
      { type: 'subheading', text: 'Walkthrough video' },
      { type: 'video', url: '' },
      { type: 'divider' },
      { type: 'callout', icon: '✅', tone: 'green', text: 'Result: the team stopped sorting requests by hand.' },
      { type: 'quote', text: 'It took a task that ate my mornings and made it disappear.', attribution: 'Client name, Operations Lead (placeholder)' },
    ],
  },

  // ---- Placeholder case studies, one or more per category. Replace with your real projects. ----

  { id: 'hubspot-industry-classifier', title: 'HubSpot Industry Classifier with Gemini', description: 'Classifies CRM companies by industry with a confidence score; unsure ones go to human review.', tags: ['n8n', 'ai-agents'], tools: ['n8n', 'HubSpot', 'Gemini'], content: placeholderContent('CRM industry tagging') },
  { id: 'crm-lead-enrichment', title: 'Lead Enrichment & Scoring', description: 'Enriches new leads with company data, scores them and routes the best ones to sales.', tags: ['n8n'], tools: ['n8n', 'HubSpot', 'OpenAI'], content: placeholderContent('lead research') },
  { id: 'linkedin-content-pipeline', title: 'LinkedIn Content Pipeline with Approval', description: 'AI drafts posts and images, you approve in a sheet, and only approved posts get published.', tags: ['n8n', 'ai-agents'], tools: ['n8n', 'OpenAI', 'Google Sheets', 'LinkedIn'], content: placeholderContent('content creation') },

  { id: 'inbox-to-tasks-ai-assistant', title: 'AI Assistant: Inbox to Tasks', description: 'Reads incoming emails, drafts replies and creates tasks, with you approving each action.', tags: ['ai-agents'], tools: ['n8n', 'OpenAI', 'Gmail', 'ClickUp'], content: placeholderContent('email triage') },
  { id: 'whatsapp-support-agent', title: 'WhatsApp Support Agent (Text, Voice, Images)', description: 'Answers customer questions on WhatsApp from voice notes, text and product photos using your store data.', tags: ['ai-whatsapp', 'ecommerce-agents'], tools: ['WhatsApp', 'n8n', 'OpenAI'], content: placeholderContent('customer support') },
  { id: 'lead-qualification-voice-agent', title: 'AI Voice Agent for Lead Qualification', description: 'Calls new leads within a minute, asks qualifying questions and books a call for the hot ones.', tags: ['voice-agents'], tools: ['Vapi', 'n8n', 'Calendly'], content: placeholderContent('lead follow-up calls') },
  { id: 'shopify-abandoned-cart-recovery', title: 'Shopify Abandoned Cart Recovery', description: 'Spots abandoned carts and sends personalised AI-written recovery emails.', tags: ['ecommerce-agents'], tools: ['Shopify', 'n8n', 'OpenAI'], content: placeholderContent('abandoned carts') },

];

/*
 * BLOG: placeholder articles shown on the Blog page (#/blog). Each post gets its own page (#/blog/<id>)
 * and uses the same content blocks as case studies.
 */
const BLOG_POSTS = [
  { id: 'n8n-vs-zapier', date: '2026-12-01', readTime: '6 min', tag: 'Automation', title: 'PLACEHOLDER: n8n vs Zapier for growing teams', description: 'PLACEHOLDER: when self-hosted n8n beats per-task pricing, and when it does not.', content: [{ type: 'callout', icon: '✏️', tone: 'yellow', text: '**Placeholder article.** Write the real post in `js/data.js` under `BLOG_POSTS`.' }, { type: 'p', text: 'PLACEHOLDER: article text.' }] },
  { id: 'whatsapp-ai-agent-guide', date: '2026-11-20', readTime: '8 min', tag: 'AI Agents', title: 'PLACEHOLDER: How a WhatsApp AI agent handles voice notes and photos', description: 'PLACEHOLDER: the moving parts behind a WhatsApp support agent.', content: [{ type: 'callout', icon: '✏️', tone: 'yellow', text: '**Placeholder article.** Write the real post in `js/data.js` under `BLOG_POSTS`.' }, { type: 'p', text: 'PLACEHOLDER: article text.' }] },
  { id: 'voice-agent-cost', date: '2026-11-05', readTime: '5 min', tag: 'Voice Agents', title: 'PLACEHOLDER: What an AI voice agent really costs per call', description: 'PLACEHOLDER: a breakdown of minutes, models and telephony.', content: [{ type: 'callout', icon: '✏️', tone: 'yellow', text: '**Placeholder article.** Write the real post in `js/data.js` under `BLOG_POSTS`.' }, { type: 'p', text: 'PLACEHOLDER: article text.' }] },
];
