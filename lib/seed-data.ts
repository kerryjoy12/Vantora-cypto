import type { Author, Category, PostInput, Video } from "./types";

/**
 * Original sample content for VANTORA.
 * The same data powers the development preview and supabase/seed.sql.
 * Production posts are created in /admin.
 */

export interface SeedPost extends PostInput {
  id: string;
  created_at: string;
  updated_at: string;
  created_by?: string | null;
}

type Section = {
  heading?: string;
  paragraphs?: string[];
  list?: string[];
  quote?: string;
};

function body(sections: Section[]): string {
  return sections
    .map((section) => {
      const parts: string[] = [];
      if (section.heading) parts.push(`<h2>${section.heading}</h2>`);
      for (const paragraph of section.paragraphs ?? []) parts.push(`<p>${paragraph}</p>`);
      if (section.list?.length) {
        parts.push(`<ul>${section.list.map((item) => `<li>${item}</li>`).join("")}</ul>`);
      }
      if (section.quote) parts.push(`<blockquote><p>${section.quote}</p></blockquote>`);
      return parts.join("");
    })
    .join("");
}

const AUTHORS: Author[] = [
  {
    id: "22222222-2222-4222-8222-222222222201",
    name: "Maya Chen",
    slug: "maya-chen",
    role_title: "Senior Markets Editor",
    bio: "Maya covers market structure, liquidity and the institutions reshaping digital asset trading. She has reported on crypto markets for more than a decade.",
    avatar_url: null,
  },
  {
    id: "22222222-2222-4222-8222-222222222202",
    name: "Daniel Okafor",
    slug: "daniel-okafor",
    role_title: "Regulation Correspondent",
    bio: "Daniel writes about crypto policy, licensing and the slow work of turning digital asset rules into practice across major markets.",
    avatar_url: null,
  },
  {
    id: "22222222-2222-4222-8222-222222222203",
    name: "Sofia Alvarez",
    slug: "sofia-alvarez",
    role_title: "Protocols & DeFi Reporter",
    bio: "Sofia reports on decentralised finance, stablecoins and the infrastructure that connects public blockchains to the wider economy.",
    avatar_url: null,
  },
  {
    id: "22222222-2222-4222-8222-222222222204",
    name: "Jonah Reed",
    slug: "jonah-reed",
    role_title: "Education Editor",
    bio: "Jonah turns complicated crypto topics into practical guides. He writes VANTORA's Learn library for readers who want substance, not hype.",
    avatar_url: null,
  },
  {
    id: "22222222-2222-4222-8222-222222222205",
    name: "Priya Nair",
    slug: "priya-nair",
    role_title: "Technology Correspondent",
    bio: "Priya covers blockchain infrastructure, payments and the engineering decisions that determine whether crypto products work at scale.",
    avatar_url: null,
  },
];

const CATEGORIES: Category[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    name: "News",
    slug: "news",
    description: "The latest reporting on crypto companies, technology and the people building the digital asset economy.",
  },
  {
    id: "11111111-1111-4111-8111-111111111112",
    name: "Markets",
    slug: "markets",
    description: "Clear analysis of price action, liquidity, derivatives and the forces moving crypto markets.",
  },
  {
    id: "11111111-1111-4111-8111-111111111113",
    name: "Regulation",
    slug: "regulation",
    description: "How laws, courts and regulators are shaping the rules for digital assets around the world.",
  },
  {
    id: "11111111-1111-4111-8111-111111111114",
    name: "DeFi",
    slug: "defi",
    description: "On-chain finance beyond the headlines: stablecoins, lending, liquidity and real-world assets.",
  },
  {
    id: "11111111-1111-4111-8111-111111111115",
    name: "Learn",
    slug: "learn",
    description: "Plain-English guides to crypto, blockchains and digital assets, written for curious readers.",
  },
];

const VIDEOS: Video[] = [
  {
    id: "33333333-3333-4333-8333-333333333301",
    title: "But how does bitcoin actually work?",
    youtube_id: "bBC-nXj3Ng4",
    channel: "3Blue1Brown",
    description: "A visual tour of the maths behind Bitcoin: ledgers, digital signatures, proof of work and why the chain is hard to rewrite.",
    duration_label: "25 min",
    featured: true,
    published_at: "2026-12-22T10:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333302",
    title: "How Ethereum really works in 2026",
    youtube_id: "On-B0WGqOZ0",
    channel: "Coin Bureau",
    description: "A structured beginner's guide to Ethereum, from gas fees and rollups to the upgrade path and the risks ahead.",
    duration_label: "Deep dive",
    featured: false,
    published_at: "2026-12-20T10:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333303",
    title: "What is liquidity in crypto?",
    youtube_id: "1k4m-UYS37U",
    channel: "CoinGecko",
    description: "What liquidity means, why it matters for every trade, and how it works inside a liquidity pool — in three minutes.",
    duration_label: "3 min",
    featured: false,
    published_at: "2026-12-18T10:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333304",
    title: "Order book vs automated market maker",
    youtube_id: "v9wbdzdxnHI",
    channel: "CoinGecko",
    description: "Exchanges use two main models to match buyers and sellers. This short animation shows how each one works.",
    duration_label: "4 min",
    featured: false,
    published_at: "2026-12-15T10:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333309",
    title: "You Won't Believe WHO Spent $500M on A SECRET ATTACK on Bitcoin...",
    youtube_id: "QssbFL_H9qM",
    channel: "Simply Bitcoin",
    description: "A discussion of a large, secretive attack on Bitcoin and what it means for the network.",
    duration_label: "Long form",
    featured: false,
    published_at: "2026-12-24T09:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333310",
    title: "Allen Helm: Bitcoin Treasury Company 2027 Outlook",
    youtube_id: "f7g-rZ9sQXQ",
    channel: "Bitcoin Magazine",
    description: "An outlook on bitcoin treasury companies heading into 2027.",
    duration_label: "Interview",
    featured: false,
    published_at: "2026-12-23T09:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333311",
    title: "Tether's USDT Launches on the Bitcoin Network",
    youtube_id: "HZ-huuTzRrw",
    channel: "Bitcoin Magazine",
    description: "A look at Tether launching USDT on the Bitcoin network.",
    duration_label: "News",
    featured: false,
    published_at: "2026-12-23T08:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333312",
    title: "T. Rowe Price's Blue Macellari: Fed Pivot and Bitcoin",
    youtube_id: "4z4I7-gnggg",
    channel: "Bitcoin Magazine",
    description: "How a Fed pivot and a quantum upgrade could prime Bitcoin for a 2027 rebound.",
    duration_label: "Interview",
    featured: false,
    published_at: "2026-12-22T09:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333313",
    title: "China Just BANNED Bitcoin AGAIN",
    youtube_id: "NQDt5JiY7Gg",
    channel: "Simply Bitcoin",
    description: "Why China banned Bitcoin again, and the reasons behind it.",
    duration_label: "Commentary",
    featured: false,
    published_at: "2026-12-22T08:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333314",
    title: "Are Bitcoin Holders Selling or Just Moving Coins?",
    youtube_id: "JImUfltjM1o",
    channel: "TFTC",
    description: "A Rabbit Hole Recap on whether bitcoin holders are selling or just moving coins.",
    duration_label: "Recap",
    featured: false,
    published_at: "2026-12-21T09:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333315",
    title: "Brent Johnson: A Surging Dollar Could Trigger the Next Bitcoin Crash",
    youtube_id: "JWS4wEu7qOY",
    channel: "Coin Stories",
    description: "How a surging dollar could trigger the next bitcoin crash.",
    duration_label: "Interview",
    featured: false,
    published_at: "2026-12-21T08:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333316",
    title: "The Solution to the Bitcoin Quantum Threat Is Already Here",
    youtube_id: "ABKZb_Zq6so",
    channel: "Swan Bitcoin",
    description: "How the bitcoin quantum threat already has a solution.",
    duration_label: "Explainer",
    featured: false,
    published_at: "2026-12-20T09:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333317",
    title: "Why the World Is Wrong About Bitcoin",
    youtube_id: "N62EliSHuew",
    channel: "What Bitcoin Did",
    description: "A conversation on why the world is wrong about bitcoin.",
    duration_label: "Podcast",
    featured: false,
    published_at: "2026-12-20T08:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333318",
    title: "CODE IS LAW? Smart Contracts Explained",
    youtube_id: "pWGLtjG-F5c",
    channel: "Finematics",
    description: "How smart contracts work on Ethereum and in DeFi.",
    duration_label: "Explainer",
    featured: false,
    published_at: "2026-12-19T09:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333319",
    title: "What is DEFI? Decentralized Finance Explained",
    youtube_id: "k9HYC0EJU6E",
    channel: "Finematics",
    description: "A guide to DeFi, MakerDAO, Compound, Uniswap and Kyber.",
    duration_label: "Explainer",
    featured: false,
    published_at: "2026-12-19T08:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333320",
    title: "What is SEI? SEI Giga Explained with Animations",
    youtube_id: "SIe4MU7SzNc",
    channel: "Whiteboard Crypto",
    description: "SEI Giga explained with animations.",
    duration_label: "Explainer",
    featured: false,
    published_at: "2026-12-18T09:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333321",
    title: "What is MEV? Front-running, Sandwich Attacks, and Slippage Explained",
    youtube_id: "8yifD9y_Eo8",
    channel: "Whiteboard Crypto",
    description: "MEV, front-running, sandwich attacks and slippage explained.",
    duration_label: "Explainer",
    featured: false,
    published_at: "2026-12-18T08:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333322",
    title: "Rollup Interoperability - Polymer Explained",
    youtube_id: "8BFKnFbHS3U",
    channel: "Whiteboard Crypto",
    description: "Rollup interoperability and Polymer explained with animation.",
    duration_label: "Explainer",
    featured: false,
    published_at: "2026-12-17T09:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333323",
    title: "DEFI - From Inception To 2021 And Beyond",
    youtube_id: "qFBYB4W2tqU",
    channel: "Finematics",
    description: "The history of decentralized finance from inception to 2021 and beyond.",
    duration_label: "Documentary",
    featured: false,
    published_at: "2026-12-17T08:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333324",
    title: "DeFi is BACK! The Renaissance of Ethereum, L2s, and Solana",
    youtube_id: "E7x0GATHDac",
    channel: "Finematics",
    description: "The renaissance of Ethereum, L2s and Solana explained.",
    duration_label: "Explainer",
    featured: false,
    published_at: "2026-12-16T09:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333325",
    title: "Bitcoin's Real Threat Isn't Quantum",
    youtube_id: "oR7q_AmvFq4",
    channel: "What Bitcoin Did",
    description: "A conversation on why quantum computing is not bitcoin's most pressing threat.",
    duration_label: "Podcast",
    featured: false,
    published_at: "2026-12-16T09:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333326",
    title: "Bitcoin Crashed to $50K: Why This Level Ends Every Bear Market",
    youtube_id: "_nzPzFZvtBg",
    channel: "What Bitcoin Did",
    description: "Why the $50K level has ended every bear market so far.",
    duration_label: "Analysis",
    featured: false,
    published_at: "2026-12-15T09:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333327",
    title: "Coinbase Losing Customers' Bitcoin",
    youtube_id: "HUAKn6i-tXo",
    channel: "Bitcoin University",
    description: "A look at how Coinbase lost customers' bitcoin.",
    duration_label: "Explainer",
    featured: false,
    published_at: "2026-12-14T09:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333328",
    title: "BTC Post-Quantum Capture",
    youtube_id: "JCzIMpPiUKw",
    channel: "Bitcoin University",
    description: "What post-quantum capture means for bitcoin.",
    duration_label: "Explainer",
    featured: false,
    published_at: "2026-12-13T09:00:00.000Z",
  },
];

export const seedCategories: Category[] = CATEGORIES;
export const seedAuthors: Author[] = AUTHORS.map((author) => ({ ...author, user_id: null }));
export const seedVideos: Video[] = VIDEOS;

const C = {
  news: CATEGORIES[0].id,
  markets: CATEGORIES[1].id,
  regulation: CATEGORIES[2].id,
  defi: CATEGORIES[3].id,
  learn: CATEGORIES[4].id,
};
const A = {
  maya: AUTHORS[0].id,
  daniel: AUTHORS[1].id,
  sofia: AUTHORS[2].id,
  jonah: AUTHORS[3].id,
  priya: AUTHORS[4].id,
};
const IMG = {
  custody: "/images/hero-custody.jpg",
  markets: "/images/cover-markets.jpg",
  policy: "/images/cover-policy.jpg",
  defi: "/images/cover-defi.jpg",
  payments: "/images/cover-payments.jpg",
  tax: "/images/cover-tax.jpg",
  staking: "/images/cover-staking.jpg",
  learn: "/images/cover-learn.jpg",
  network: "/images/cover-network.jpg",
  altcoins: "/images/cover-altcoins.jpg",
  rwa: "/images/cover-rwa.jpg",
  regulation: "/images/cover-regulation.jpg",
  derivatives: "/images/cover-derivatives.jpg",
  security: "/images/cover-security.jpg",
  charts: "/images/cover-charts.jpg",
  onchain: "/images/cover-onchain.jpg",
  mining: "/images/cover-mining.jpg",
  vault: "/images/cover-vault.jpg",
  newyear: "/images/cover-newyear.jpg",
};

export const seedPosts: SeedPost[] = [
  {
    id: "44444444-4444-4444-8444-444444444401",
    title: "Inside the quiet build-out of institutional crypto custody",
    slug: "inside-the-quiet-build-out-of-institutional-crypto-custody",
    summary:
      "Banks and asset managers are spending on vaults, sign-off rules and insurance before they spend on products. The back office is becoming crypto's most important growth story.",
    body_html: body([
      {
        paragraphs: [
          "The most closely watched race in crypto is not happening on a trading screen. It is happening in windowless rooms where keys are split into fragments, transactions need several human approvals, and every access attempt is logged.",
          "Large financial firms have moved from asking whether they should hold digital assets to asking how they can hold them safely at scale. That shift has turned custody from a technical chore into a business of its own.",
        ],
      },
      {
        heading: "From wallets to workflows",
        paragraphs: [
          "A custody operation is more than a wallet. It combines key management, hardware security, staff controls, audit trails and insurance. A firm must be able to prove who approved a transfer, why it was approved and what happened if a device failed.",
          "That is why many institutions start with a narrow set of assets and a small group of approved counterparties. They would rather run a slower process well than promise every token on day one.",
        ],
      },
      {
        heading: "The trust gap",
        paragraphs: [
          "For asset managers, the real test is whether a custodian can survive a mistake by its own staff. Good systems assume that a person will eventually click the wrong link or lose a device.",
          "The answer is to remove single points of failure: split approvals, independent checks and clear limits on what any one person can move.",
        ],
        quote: "Custody is not about trusting people less. It is about designing a system that still works when trust is tested.",
      },
      {
        heading: "What comes next",
        paragraphs: [
          "As the plumbing matures, the competitive edge will move to service. Firms will compete on speed of onboarding, clarity of reporting and the range of assets they can support without weakening controls.",
          "That is a less dramatic story than a sudden rush of demand. It is also a more durable one. Markets rarely scale on excitement alone; they scale on settlement, record-keeping and rules that people can rely on.",
        ],
      },
    ]),
    cover_image_url: IMG.custody,
    cover_image_alt: "A gold bitcoin displayed under a violet light inside a dark high-security vault",
    category_id: C.news,
    author_id: A.maya,
    status: "published",
    featured: true,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-24T06:30:00.000Z",
    scheduled_for: null,
    reading_minutes: 5,
    seo_title: "Institutional crypto custody is becoming crypto's quiet growth story",
    seo_description:
      "Banks and asset managers are building custody controls, audit trails and insurance before launching crypto products. Here is what that build-out looks like.",
    coin_tags: ["BTC", "ETH"],
    created_at: "2026-12-23T18:00:00.000Z",
    updated_at: "2026-12-24T06:30:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444402",
    title: "Bitcoin's liquidity map is changing. Here is how to read it.",
    slug: "bitcoins-liquidity-map-is-changing-here-is-how-to-read-it",
    summary:
      "Liquidity is moving across exchanges and venues. Traders who watch depth, not just price, can see where the market is fragile and where it is resilient.",
    body_html: body([
      {
        paragraphs: [
          "Price tells you where bitcoin traded. Liquidity tells you how easily it got there. That difference matters most when the market moves fast and every order seems to arrive at once.",
          "Liquidity is not one number. It is the sum of order books, market makers, lending desks and buyers who are willing to step in at lower prices. When one of those pieces thins out, prices can jump on trades that would once have been absorbed quietly.",
        ],
      },
      {
        heading: "Three places to look",
        list: [
          "<strong>Market depth:</strong> How much buying and selling sits near the current price. Thin depth means smaller trades can move the market further.",
          "<strong>Venue spread:</strong> When prices on major exchanges drift apart, it can signal that coins are moving less freely between venues.",
          "<strong>Funding and basis:</strong> Futures markets show whether traders are paying up for upside or hedging downside. Extremes often flag crowded positioning.",
        ],
      },
      {
        heading: "Why the map matters",
        paragraphs: [
          "Bitcoin's market is now spread across spot exchanges, derivatives venues, funds and over-the-counter desks. A calm chart on one venue can hide stress on another.",
          "For long-term holders, the lesson is not to trade every twitch. It is to treat liquidity as a risk gauge. Deep markets absorb shocks. Fragile ones amplify them.",
        ],
        quote: "A market is only as strong as the buyers who are still there when prices fall.",
      },
      {
        paragraphs: [
          "Watch how depth changes around large moves, not only the size of the move itself. If prices recover but liquidity stays thin, the bounce may be built on very little.",
        ],
      },
    ]),
    cover_image_url: IMG.markets,
    cover_image_alt: "Dark trading desk with violet candlestick charts on three monitors",
    category_id: C.markets,
    author_id: A.maya,
    status: "published",
    featured: true,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-23T14:10:00.000Z",
    scheduled_for: null,
    reading_minutes: 5,
    seo_title: "Bitcoin liquidity map: depth, spreads and funding explained",
    seo_description:
      "A practical guide to reading bitcoin liquidity across spot, derivatives and over-the-counter venues, and why market depth matters as much as price.",
    coin_tags: ["BTC", "ETH"],
    created_at: "2026-12-23T09:00:00.000Z",
    updated_at: "2026-12-23T14:10:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444403",
    title: "Stablecoin rules move from drafts to rulebooks",
    slug: "stablecoin-rules-move-from-drafts-to-rulebooks",
    summary:
      "Lawmakers have spent years debating stablecoins. The harder phase has started: turning broad principles into reserve, redemption and disclosure rules that companies can follow.",
    body_html: body([
      {
        paragraphs: [
          "Stablecoin policy has entered its operational phase. The question is no longer whether dollar-linked tokens should be regulated, but what a regulated issuer must hold, publish and promise to token holders.",
          "That shift brings familiar financial questions into a new setting. What counts as a high-quality reserve? How fast must redemptions be honoured? Who checks the numbers, and how often?",
        ],
      },
      {
        heading: "The three tests",
        paragraphs: [
          "First is reserve quality: whether the assets behind a token can be sold quickly without losing value. Second is redemption: whether holders can exit at par, including on stressful days. Third is disclosure: whether the public can see the reserve composition clearly enough to judge it.",
          "Rules that look strict on paper can still fail in practice if they leave gaps between what is reported and what is actually held. Detailed reporting and independent assurance are becoming central to the debate.",
        ],
      },
      {
        heading: "A split market",
        paragraphs: [
          "Large issuers with audited reserves may find compliance easier to absorb. Smaller tokens could face higher costs or lose access to major venues.",
          "That does not mean consolidation is automatic. Clear rules can also create room for new entrants that build compliance into the product from the start.",
        ],
        quote: "The interesting question is no longer who supports stablecoins. It is who can prove their reserves when it is inconvenient.",
      },
      {
        heading: "What to watch",
        paragraphs: [
          "Watch the details on redemption rights, reserve maturity and the treatment of tokens offered across borders. Those technical choices will decide which business models survive.",
        ],
      },
    ]),
    cover_image_url: IMG.policy,
    cover_image_alt: "Dark marble hall with a glowing violet ring above a glass desk",
    category_id: C.regulation,
    author_id: A.daniel,
    status: "published",
    featured: true,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-22T11:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Stablecoin regulation: reserve, redemption and disclosure rules",
    seo_description:
      "Stablecoin rules are moving from broad principles to detailed operational standards. Here are the three tests that will shape the market.",
    coin_tags: ["ETH", "XRP", "SOL"],
    created_at: "2026-12-22T07:00:00.000Z",
    updated_at: "2026-12-22T11:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444404",
    title: "DeFi's next growth phase is boring. That is the point.",
    slug: "defis-next-growth-phase-is-boring-that-is-the-point",
    summary:
      "The most important DeFi projects are no longer chasing explosive yields. They are cutting risk, improving capital efficiency and making on-chain finance easier to audit.",
    body_html: body([
      {
        paragraphs: [
          "DeFi grew up on promises of high yields and round-the-clock speculation. Its next chapter looks far less exciting: tighter risk limits, better collateral rules and interfaces that explain what a user is actually signing.",
          "That is a healthy change. A financial system earns trust by surviving ordinary bad days, not by offering its best numbers at the top of a cycle.",
        ],
      },
      {
        heading: "From yield to durability",
        paragraphs: [
          "Lending markets now put more emphasis on collateral quality, liquidation design and the behaviour of large borrowers. Stablecoin liquidity has become a core building block rather than a side note.",
          "At the same time, users are asking better questions. Is the yield paid in a token that can be printed? What happens if a bridge pauses? Who controls the upgrade keys?",
        ],
      },
      {
        heading: "Where the growth is",
        list: [
          "<strong>Stablecoin payments:</strong> Faster settlement for businesses that operate across borders.",
          "<strong>Tokenised funds:</strong> Traditional assets with on-chain records and faster transfer.",
          "<strong>On-chain lending:</strong> Transparent credit markets with rules set in code.",
        ],
      },
      {
        paragraphs: [
          "None of these markets will grow in a straight line. The winners will be the protocols that treat security and disclosure as product features, not as chores.",
        ],
        quote: "Boring infrastructure is what lets ambitious products reach people who never plan to read a smart contract.",
      },
    ]),
    cover_image_url: IMG.defi,
    cover_image_alt: "Abstract violet glass spheres connected by glowing liquidity streams on a dark background",
    category_id: C.defi,
    author_id: A.sofia,
    status: "published",
    featured: true,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-21T09:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "DeFi's next phase: stablecoins, tokenised funds and safer lending",
    seo_description:
      "DeFi is moving from high-yield promises to durable infrastructure. Here is where the next phase of growth is likely to come from.",
    coin_tags: ["ETH", "LINK", "ADA"],
    created_at: "2026-12-20T17:00:00.000Z",
    updated_at: "2026-12-21T09:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444405",
    title: "Crypto payments move closer to everyday checkout rails",
    slug: "crypto-payments-move-closer-to-everyday-checkout-rails",
    summary:
      "Stablecoins and faster settlement networks are winning small roles in payment stacks. The winners will be invisible to shoppers and simple for merchants to reconcile.",
    body_html: body([
      {
        paragraphs: [
          "Crypto payments have long been sold as a replacement for cards. The more realistic path is quieter: crypto rails doing one job inside a payment stack, such as settling a cross-border transfer or moving funds between merchant accounts in seconds.",
          "For a shopper, the experience should look ordinary. Tap, approve and receive a receipt. The digital asset activity happens behind the scenes, handled by a payment provider.",
        ],
      },
      {
        heading: "What merchants actually need",
        list: [
          "Predictable settlement, so cash flow is easy to plan.",
          "Low failure rates, including during busy periods.",
          "Clear records for accounting, refunds and disputes.",
          "A way to reduce exposure to token price moves between checkout and settlement.",
        ],
      },
      {
        heading: "The parts still being built",
        paragraphs: [
          "Payment firms must connect on-chain settlement to the older banking system without adding delays or new risks. That means strong controls over who can move funds and when.",
          "Consumer protection also matters. A payment that cannot be reversed needs clear warnings and a simple dispute process, or it will struggle to earn repeat use.",
        ],
      },
      {
        heading: "A slow, useful advance",
        paragraphs: [
          "The likely winners will not be the networks that generate the most noise. They will be the ones that make settlement cheaper and more reliable while staying out of the customer's way.",
        ],
        quote: "The best payment rail is the one nobody has to think about.",
      },
    ]),
    cover_image_url: IMG.payments,
    cover_image_alt: "Dark close-up of a phone showing an abstract violet payment signal above a counter",
    category_id: C.news,
    author_id: A.priya,
    status: "published",
    featured: false,
    sponsored: true,
    sponsor_name: "Northline Pay",
    published_at: "2026-12-24T08:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Crypto payments: how digital assets fit into everyday checkout",
    seo_description:
      "Crypto payment adoption is moving through settlement and back-office rails. Here is what merchants need before digital assets reach everyday checkout.",
    coin_tags: ["BTC", "LTC", "BCH"],
    created_at: "2026-12-23T20:00:00.000Z",
    updated_at: "2026-12-24T08:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444406",
    title: "Why bitcoin's calm weeks matter more than its loud ones",
    slug: "why-bitcoins-calm-weeks-matter-more-than-its-loud-ones",
    summary:
      "Quiet markets are where ownership changes hands. Low volatility can hide steady accumulation, falling leverage and a more patient set of holders.",
    body_html: body([
      {
        paragraphs: [
          "A calm bitcoin chart can look like nothing is happening. Under the surface, quiet periods often do more work than violent ones. Leverage falls, weak positions close and long-term buyers accumulate without pushing the price around.",
          "That makes calm weeks a useful signal, especially after a busy stretch. The market is not asleep. It is changing hands.",
        ],
      },
      {
        heading: "What happens when the noise stops",
        paragraphs: [
          "During volatile weeks, short-term traders dominate volume. In calmer weeks, their share tends to fall. Spot buyers and sellers become more important in setting the price.",
          "That shift usually leads to a firmer base. It can also take time to show up in price. Patience is part of the process.",
        ],
      },
      {
        heading: "Three quiet signals",
        list: [
          "<strong>Lower funding costs:</strong> Traders are paying less to hold bullish positions, a sign that leverage is cooling.",
          "<strong>Steady exchange balances:</strong> Coins are not rushing toward exchanges to be sold.",
          "<strong>Narrower price ranges:</strong> Volatility is compressing, which often comes before a larger move.",
        ],
      },
      {
        paragraphs: [
          "None of these signals predicts the next move on its own. Together they describe a market that is building a base rather than running on adrenaline.",
        ],
        quote: "Volatility gets the attention. Accumulation does the work.",
      },
    ]),
    cover_image_url: IMG.charts,
    cover_image_alt: "Glass display with calm violet chart lines on a dark background",
    category_id: C.markets,
    author_id: A.maya,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-24T05:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Bitcoin's calm weeks: what low volatility hides",
    seo_description:
      "Low volatility can hide falling leverage and steady accumulation. Here are three quiet signals to watch in bitcoin markets.",
    coin_tags: ["BTC"],
    created_at: "2026-12-23T16:00:00.000Z",
    updated_at: "2026-12-24T05:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444407",
    title: "Crypto tax reporting: what exchanges collect now and why it matters",
    slug: "crypto-tax-reporting-what-exchanges-collect-now-and-why-it-matters",
    summary:
      "New reporting habits are turning crypto into a more ordinary part of the tax system. For traders, the important work is keeping a clean record of cost and date.",
    body_html: body([
      {
        paragraphs: [
          "For years, crypto taxes depended on self-reporting and a pile of exchange exports. That is changing as more jurisdictions ask trading platforms to report certain transactions in standard forms.",
          "The direction is clear even where the details differ: tax authorities want the same kind of third-party reporting they already receive from banks and brokers.",
        ],
      },
      {
        heading: "What platforms can see",
        paragraphs: [
          "A centralised exchange knows when an account sells a token, what it received and when the asset was credited. It may not know the original purchase price if the coins came from another wallet or platform.",
          "That gap is why cost basis remains the hard part. Reporting forms are a useful cross-check, not a replacement for your own records.",
        ],
      },
      {
        heading: "A simple record-keeping routine",
        list: [
          "Download monthly statements from every exchange you use.",
          "Record the date, amount and price of each purchase, sale and swap.",
          "Keep wallet addresses and transfer records together with the exchange statements.",
          "Ask a qualified tax adviser about your own situation before filing.",
        ],
      },
      {
        paragraphs: [
          "Reporting rules will keep changing by country. Good records travel well. They make it easier to answer questions from a platform, an accountant or a tax authority.",
        ],
      },
    ]),
    cover_image_url: IMG.tax,
    cover_image_alt: "Dark desk with a glowing violet document grid and an abstract fiscal stamp",
    category_id: C.regulation,
    author_id: A.daniel,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-23T16:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 5,
    seo_title: "Crypto tax reporting: what exchanges collect and how to prepare",
    seo_description:
      "Exchanges are reporting more crypto transaction data to tax authorities. Here is what they collect and how to keep a clean cost-basis record.",
    coin_tags: ["BTC", "ETH"],
    created_at: "2026-12-23T10:00:00.000Z",
    updated_at: "2026-12-23T16:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444408",
    title: "Liquid staking is maturing. The risks are maturing too.",
    slug: "liquid-staking-is-maturing-the-risks-are-maturing-too",
    summary:
      "Liquid staking has become a major part of DeFi. The next stage is about measuring the layered risks that come with a receipt token on top of a staked asset.",
    body_html: body([
      {
        paragraphs: [
          "Liquid staking lets a holder earn rewards for helping secure a proof-of-stake network while keeping a tradable token that represents the staked position. It solved a real problem: locked capital.",
          "It also created a new chain of dependencies. The value of a liquid staking token depends on the validator, the staking protocol, the smart contracts and the market for the receipt token itself.",
        ],
      },
      {
        heading: "One asset, several layers",
        paragraphs: [
          "When a receipt token is used as collateral or deposited into another protocol, the same coins can support more than one position. That can improve capital efficiency, but losses can travel further than expected.",
          "Investors should ask whether the extra yield is paying for real additional activity or simply for accepting more risk.",
        ],
      },
      {
        heading: "Questions worth asking",
        list: [
          "Who operates the validators, and how are they chosen?",
          "Can the receipt token be redeemed quickly if markets are stressed?",
          "What happens if a lending market that accepts the token becomes illiquid?",
          "Are the smart contracts audited, and who can upgrade them?",
        ],
      },
      {
        paragraphs: [
          "Liquid staking is not going away. It is becoming part of the financial plumbing. That makes plain disclosure about its risks more important, not less.",
        ],
        quote: "Yield is a return for taking risk. The job is to know which risk you are being paid for.",
      },
    ]),
    cover_image_url: IMG.staking,
    cover_image_alt: "Stacked translucent violet blocks linked by thin glowing lines on black",
    category_id: C.defi,
    author_id: A.sofia,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-23T10:30:00.000Z",
    scheduled_for: null,
    reading_minutes: 5,
    seo_title: "Liquid staking risks: what sits behind the receipt token",
    seo_description:
      "Liquid staking adds layers of risk to staked assets. Here are the questions investors should ask about validators, redemptions and smart contracts.",
    coin_tags: ["ETH", "SOL"],
    created_at: "2026-12-22T18:00:00.000Z",
    updated_at: "2026-12-23T10:30:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444410",
    title: "The next crypto cycle will be judged by uptime, not uptrends",
    slug: "the-next-crypto-cycle-will-be-judged-by-uptime-not-uptrends",
    summary:
      "As crypto products reach more users, reliability becomes the feature that matters. Networks and apps are learning to measure success in failed transactions, not just daily gains.",
    body_html: body([
      {
        paragraphs: [
          "Every crypto cycle has a favourite metric. In the last one it was often total value locked or the size of a funding round. The next one may be less glamorous: uptime.",
          "Uptime means the share of time a service is working as expected. For a payment network or a trading venue, it is the difference between a product people rely on and a demo they tolerate.",
        ],
      },
      {
        heading: "Why reliability is hard",
        paragraphs: [
          "Public blockchains are open to anyone. That makes them targets for spam, sudden demand spikes and complex attacks. A network that works well on a quiet Tuesday can struggle when thousands of users act at once.",
          "The same is true of apps. A clean interface can hide a fragile back end. When a popular token launches or a market jumps, the weak points appear quickly.",
        ],
      },
      {
        heading: "Better questions for builders",
        list: [
          "What happens to fees when demand doubles in an hour?",
          "How quickly can the team diagnose a stuck transaction?",
          "Are there backup data sources for prices and balances?",
          "Does the app tell users the truth when a service is degraded?",
        ],
      },
      {
        paragraphs: [
          "Reliability will not replace price as a headline. It will decide which products still have users when the headline cycle turns.",
        ],
        quote: "Adoption starts with a click. It continues with the second click working too.",
      },
    ]),
    cover_image_url: IMG.network,
    cover_image_alt: "Crystalline violet network of glass cubes over a dark plane",
    category_id: C.news,
    author_id: A.priya,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-22T08:15:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Crypto's next cycle will be judged by uptime, not uptrends",
    seo_description:
      "Reliability is becoming a key measure of crypto products. Here is why uptime and honest failure handling will shape the next cycle.",
    coin_tags: ["ETH", "SOL"],
    created_at: "2026-12-21T18:00:00.000Z",
    updated_at: "2026-12-22T08:15:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444411",
    title: "Altcoin rotation: three signals that separate noise from trend",
    slug: "altcoin-rotation-three-signals-that-separate-noise-from-trend",
    summary:
      "When money rotates beyond bitcoin, not every rally is real. Liquidity, participation and follow-through help separate a lasting trend from a short squeeze.",
    body_html: body([
      {
        paragraphs: [
          "Altcoin season is a popular phrase with a loose definition. In practice, rotation happens in stages. Bitcoin moves first, liquidity spreads to large-cap tokens, and only later does it reach smaller projects.",
          "That sequence matters because it gives investors a way to judge whether a move is broad or brittle.",
        ],
      },
      {
        heading: "Signal one: breadth",
        paragraphs: [
          "A healthy rotation lifts many quality tokens, not one or two. When a single coin runs while the rest of the market stalls, the move is often driven by a specific story or a squeeze in derivatives.",
          "Breadth is not a guarantee. It simply shows that more than one group of buyers is participating.",
        ],
      },
      {
        heading: "Signal two: volume quality",
        paragraphs: [
          "Volume can be real or manufactured. Look for activity spread across several venues and sustained over days rather than minutes. A sudden spike that disappears as quickly as it arrived is usually noise.",
        ],
      },
      {
        heading: "Signal three: follow-through",
        paragraphs: [
          "After a strong day, do buyers return on the next pullback? Markets that hold higher lows tend to have steadier demand. Markets that give back every gain are being traded, not accumulated.",
        ],
        quote: "Rotation is not a single day. It is a pattern of buyers showing up after the first burst of excitement fades.",
      },
    ]),
    cover_image_url: IMG.altcoins,
    cover_image_alt: "Cluster of violet and silver digital tokens rising over a dark landscape",
    category_id: C.markets,
    author_id: A.maya,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-21T17:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Altcoin rotation: breadth, volume and follow-through",
    seo_description:
      "Not every altcoin rally is a real rotation. Here are three signals that help separate a durable trend from market noise.",
    coin_tags: ["SOL", "XRP", "ADA", "LINK"],
    created_at: "2026-12-21T11:00:00.000Z",
    updated_at: "2026-12-21T17:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444412",
    title: "Real-world assets are finding their on-chain plumbing",
    slug: "real-world-assets-are-finding-their-on-chain-plumbing",
    summary:
      "Tokenised funds and credit are moving from pilot projects to production. The hard work is not the token. It is the legal claim, the data and the settlement process behind it.",
    body_html: body([
      {
        paragraphs: [
          "Tokenising a real-world asset means putting a digital token on a blockchain that represents a claim on something outside it, such as a fund, a bond or a private credit pool. The token is the easy part. The legal claim and the data feeding it are the real work.",
        ],
      },
      {
        heading: "What makes it real",
        paragraphs: [
          "A token is only as good as the contract behind it. Investors need to know which legal entity holds the asset, what rights the token gives them and how those rights are enforced if something goes wrong.",
          "Then there is data. Net asset values, interest payments and ownership records must be reported accurately and on time. If the data is late or wrong, the on-chain product is misleading no matter how clean the code looks.",
        ],
      },
      {
        heading: "Where the demand comes from",
        list: [
          "<strong>Faster settlement:</strong> Transferring a fund position in minutes instead of days.",
          "<strong>Programmable collateral:</strong> Using tokenised assets in lending markets with clear rules.",
          "<strong>New distribution:</strong> Reaching investors outside a fund's home market.",
        ],
      },
      {
        paragraphs: [
          "The opportunity is large but gradual. Each asset class will move at its own speed, shaped by regulation and by how much operational change incumbents are willing to accept.",
        ],
        quote: "On-chain does not mean risk-free. It means the record is shared and the rules are easier to inspect.",
      },
    ]),
    cover_image_url: IMG.rwa,
    cover_image_alt: "Glass office towers linked to a glowing violet chain of blocks on black",
    category_id: C.defi,
    author_id: A.sofia,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-21T12:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Real-world assets on-chain: legal claims, data and settlement",
    seo_description:
      "Tokenised real-world assets are moving into production. Learn what makes them legitimate and where demand is coming from.",
    coin_tags: ["LINK", "XRP", "ETH"],
    created_at: "2026-12-21T07:00:00.000Z",
    updated_at: "2026-12-21T12:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444413",
    title: "Licensing, not slogans: how policy clarity reshapes exchange competition",
    slug: "licensing-not-slogans-how-policy-clarity-reshapes-exchange-competition",
    summary:
      "When regulators publish clear licensing paths, exchanges can plan. The result is less talk about leaving markets and more competition on controls, products and trust.",
    body_html: body([
      {
        paragraphs: [
          "Crypto exchanges once treated regulation as a weather event: something to complain about and wait out. That has changed in markets where lawmakers have set out a clear route to authorisation.",
          "A licence is not a prize in itself. It is a set of rules that makes a business easier to value, because customers and partners know what happens when something goes wrong.",
        ],
      },
      {
        heading: "The cost of ambiguity",
        paragraphs: [
          "Unclear rules push firms to limit what they offer. A platform may list fewer tokens, restrict leverage or block certain customers because it cannot tell whether the service is allowed.",
          "That caution protects the firm, but it also leaves users to guess where they can trade safely. Clear rules replace guesswork with disclosure and supervision.",
        ],
      },
      {
        heading: "What competition looks like after clarity",
        list: [
          "<strong>Controls:</strong> Stronger custody and market-surveillance systems become selling points.",
          "<strong>Product breadth:</strong> Firms can launch services when the rules are known, not after long legal debates.",
          "<strong>Cross-border access:</strong> Mutual recognition between regimes can reduce duplicate approvals.",
        ],
      },
      {
        paragraphs: [
          "No framework is perfect, and rules will keep changing. But clarity has a practical effect: it moves competition from who can avoid oversight to who can operate well within it.",
        ],
        quote: "Regulation does not decide who wins. It decides what the game is.",
      },
    ]),
    cover_image_url: IMG.regulation,
    cover_image_alt: "Glass regulatory chamber at dusk with violet light along the floor",
    category_id: C.regulation,
    author_id: A.daniel,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-20T09:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Crypto licensing: how policy clarity changes exchange competition",
    seo_description:
      "Clear crypto licensing paths change how exchanges compete. Here is why regulatory clarity matters for products, controls and trust.",
    coin_tags: ["BNB", "XRP", "ADA"],
    created_at: "2026-12-19T18:00:00.000Z",
    updated_at: "2026-12-20T09:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444414",
    title: "Derivatives are growing up, and that changes the market's tempo",
    slug: "derivatives-are-growing-up-and-that-changes-the-markets-tempo",
    summary:
      "Crypto futures and options are moving into more regulated hands. Better risk controls could smooth the wildest swings, but leverage never disappears.",
    body_html: body([
      {
        paragraphs: [
          "Crypto derivatives used to be a retail-heavy business known for sudden liquidations. They are now a core part of institutional trading, with clearing houses, margin rules and risk teams sitting between traders and the market.",
          "That change does not remove leverage. It changes who carries the risk when a position goes wrong.",
        ],
      },
      {
        heading: "From venues to infrastructure",
        paragraphs: [
          "Regulated futures and options are cleared through intermediaries. That adds steps, documents and capital costs, but it also reduces the chance that one failed trading firm takes others down with it.",
          "For the market as a whole, the result can be a slower tempo: fewer extreme spikes, more hedging, and more participation from firms that cannot hold coins directly.",
        ],
      },
      {
        heading: "What it means for traders",
        list: [
          "<strong>Funding rates still matter:</strong> They show the cost of staying leveraged and the mood of speculative traders.",
          "<strong>Open interest tells a story:</strong> Rising open interest with flat prices can flag building tension.",
          "<strong>Liquidation clusters remain:</strong> Leverage has not gone away, it has moved to different venues.",
        ],
      },
      {
        paragraphs: [
          "Mature derivatives markets do not make crypto safe. They make it more efficient at repricing risk, which is a quieter but more useful kind of progress.",
        ],
        quote: "Leverage is a magnifying glass. Better plumbing does not change what it shows you.",
      },
    ]),
    cover_image_url: IMG.derivatives,
    cover_image_alt: "Futuristic trading room with layered violet futures curves on glass panels",
    category_id: C.markets,
    author_id: A.maya,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-19T11:30:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Crypto derivatives are maturing: what changes for markets",
    seo_description:
      "Regulated crypto futures and options are changing market structure. Learn how clearing, margin and hedging affect leverage and volatility.",
    coin_tags: ["BTC", "ETH", "BNB"],
    created_at: "2026-12-19T08:00:00.000Z",
    updated_at: "2026-12-19T11:30:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444415",
    title: "Seed phrases, explained: how to protect your crypto without losing access",
    slug: "seed-phrases-explained-how-to-protect-your-crypto-without-losing-access",
    summary:
      "A seed phrase is a backup for a crypto wallet. Store it offline, never share it and understand that losing it can mean losing the funds. Here is a calm, practical approach.",
    body_html: body([
      {
        paragraphs: [
          "A seed phrase is a list of words, usually twelve or twenty-four, that can rebuild a crypto wallet's keys. Anyone who has the phrase can move the funds. That makes it powerful and dangerous at the same time.",
          "Treat it like the key to a safe: useful only if it stays private and survives a fire, flood or lost bag.",
        ],
      },
      {
        heading: "What to do",
        list: [
          "Write the words by hand, in order, and check them twice.",
          "Store the backup offline in more than one secure place, ideally in different buildings.",
          "Never type the phrase into a website, chat, email or app that asks for it.",
          "Never take a photo of it or save it in cloud notes.",
          "Consider a metal backup if fire or water is a serious risk.",
        ],
      },
      {
        heading: "What to avoid",
        paragraphs: [
          "No legitimate support agent needs your seed phrase. No giveaway needs it. No wallet upgrade needs it. If someone asks, it is a scam, even if the request looks official.",
          "Be careful with 'split' backups and clever schemes you do not fully understand. A backup you cannot restore under stress is not a backup.",
        ],
      },
      {
        heading: "Test before you rely on it",
        paragraphs: [
          "After you store the phrase, restore the wallet on a spare device before it holds meaningful funds. Delete the test wallet afterwards and make sure the phrase itself stays offline.",
        ],
        quote: "Your seed phrase is not a password. It cannot be reset. It can only be kept or lost.",
      },
    ]),
    cover_image_url: IMG.security,
    cover_image_alt: "Hardware wallet and metal backup plate on a dark desk with violet rim light",
    category_id: C.learn,
    author_id: A.jonah,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-19T08:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 5,
    seo_title: "Seed phrase security: how to back up a crypto wallet safely",
    seo_description:
      "Learn what a seed phrase is, how to store it offline and what never to do with your crypto wallet backup.",
    coin_tags: ["BTC", "ETH", "LTC"],
    created_at: "2026-12-18T16:00:00.000Z",
    updated_at: "2026-12-19T08:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444416",
    title: "How to read a crypto candlestick chart in five minutes",
    slug: "how-to-read-a-crypto-candlestick-chart-in-five-minutes",
    summary:
      "Each candlestick packs four pieces of information: open, high, low and close. Learn what they show and what they cannot tell you.",
    body_html: body([
      {
        paragraphs: [
          "A candlestick chart looks busy at first. It is simply a compact way to show how the price of an asset moved during a fixed period, such as an hour, a day or a week.",
        ],
      },
      {
        heading: "Four numbers in one shape",
        list: [
          "<strong>Open:</strong> the price at the start of the period.",
          "<strong>High:</strong> the highest price reached.",
          "<strong>Low:</strong> the lowest price reached.",
          "<strong>Close:</strong> the price at the end.",
        ],
      },
      {
        paragraphs: [
          "The thick part is called the body. It runs from open to close. The thin lines above and below are wicks, showing the high and low. Many charts use green when the close is above the open and red when it is below.",
        ],
      },
      {
        heading: "Reading the story",
        paragraphs: [
          "A long body means the price moved firmly in one direction. A small body with long wicks means both buyers and sellers pushed the price around, but neither side held control by the close.",
          "Look at groups of candles, not just one. A single candle is a snapshot. Several candles in a row show whether a move is speeding up, slowing down or meeting resistance.",
        ],
      },
      {
        heading: "What charts do not tell you",
        paragraphs: [
          "A chart does not explain why the price moved. It also cannot guarantee what happens next. Treat patterns as possible signals, not promises. Volume and context help, but risk management matters more than any shape.",
        ],
        quote: "A candlestick is a record of what happened. It is not a forecast of what will.",
      },
    ]),
    cover_image_url: IMG.charts,
    cover_image_alt: "Dark glass panel showing violet and red candlesticks",
    category_id: C.learn,
    author_id: A.jonah,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-18T10:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "How to read crypto candlestick charts: open, high, low, close",
    seo_description:
      "A five-minute beginner's guide to crypto candlestick charts, including bodies, wicks, colours and the limits of chart patterns.",
    coin_tags: ["BTC", "ETH"],
    created_at: "2026-12-17T18:00:00.000Z",
    updated_at: "2026-12-18T10:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444417",
    title: "What a busier on-chain week tells us about real demand",
    slug: "what-a-busier-on-chain-week-tells-us-about-real-demand",
    summary:
      "More transactions and active addresses can be a sign of genuine use, or of airdrop farming and bots. Separating the two takes a closer look at fees and behaviour.",
    body_html: body([
      {
        paragraphs: [
          "On-chain activity is one of crypto's most transparent signals. Anyone can see transactions, fees and wallet activity. The catch is that activity is not the same as demand.",
          "A busy week can reflect more people using a network. It can also reflect bots, incentive farming or a single application generating most of the traffic.",
        ],
      },
      {
        heading: "Look at fees, not just counts",
        paragraphs: [
          "Transactions that pay real fees are harder to fake. If activity rises while fee revenue stays flat, much of the extra traffic may be low-value or subsidised.",
          "A healthier pattern is moderate growth in users, fees and fee revenue together. That suggests people are finding enough value to pay for the service.",
        ],
      },
      {
        heading: "Follow the money, then the users",
        list: [
          "<strong>Active addresses:</strong> Useful, but one person can control many wallets.",
          "<strong>Fee revenue:</strong> A better proxy for willingness to pay.",
          "<strong>Value settled:</strong> Shows economic weight, though it can be inflated by internal transfers.",
        ],
      },
      {
        paragraphs: [
          "No single metric proves durable demand. Used together, they help separate a network that is growing from one that is merely being used by a promotion.",
        ],
        quote: "Activity is easy to manufacture. Fees are harder to fake.",
      },
    ]),
    cover_image_url: IMG.onchain,
    cover_image_alt: "Dark globe wrapped in glowing violet transaction lines",
    category_id: C.news,
    author_id: A.maya,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-20T14:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "On-chain activity vs real demand: fees, users and value settled",
    seo_description:
      "Not all on-chain activity is real demand. Learn how to read transactions, fees and active addresses together.",
    coin_tags: ["BTC", "ETH", "SOL"],
    created_at: "2026-12-20T09:00:00.000Z",
    updated_at: "2026-12-20T14:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444418",
    title: "Proof of work vs proof of stake: the trade-offs that matter",
    slug: "proof-of-work-vs-proof-of-stake-the-trade-offs-that-matter",
    summary:
      "Both methods help a network agree on its history. They differ in energy use, who can participate and how the system punishes bad behaviour. Here is a balanced guide.",
    body_html: body([
      {
        paragraphs: [
          "Every public blockchain needs a way for strangers to agree on one history of transactions. Proof of work and proof of stake are two answers to that problem. The debate between them is often tribal, but the real differences are practical.",
        ],
      },
      {
        heading: "Proof of work",
        paragraphs: [
          "In proof of work, miners compete to add the next block by solving a mathematical puzzle. The winner earns new coins and fees. Security comes from the cost of the computing power and energy needed to attack the chain.",
          "The main strengths are simplicity and a long track record. The main costs are energy use and the tendency for mining to concentrate in places with cheap power and specialised hardware.",
        ],
      },
      {
        heading: "Proof of stake",
        paragraphs: [
          "In proof of stake, validators lock up the network's own coins for the right to propose and check blocks. Bad behaviour can lead to part of the stake being taken away, a penalty known as slashing.",
          "This uses far less energy and makes participation easier for people without industrial hardware. Critics worry about large holders gaining influence and about the complexity of penalties and staking services.",
        ],
      },
      {
        heading: "How to compare them",
        list: [
          "<strong>Energy:</strong> Proof of stake uses much less. Proof of work turns energy into security.",
          "<strong>Access:</strong> Staking needs coins; mining needs hardware and cheap power.",
          "<strong>Governance:</strong> Both can concentrate influence, but in different ways.",
        ],
      },
      {
        paragraphs: [
          "Neither design is perfect. The useful question is which trade-offs fit the network's goals and the risks its users need to accept.",
        ],
      },
    ]),
    cover_image_url: IMG.mining,
    cover_image_alt: "Two contrasting grids of violet light, one energetic and one calm, on black",
    category_id: C.learn,
    author_id: A.jonah,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-18T15:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 5,
    seo_title: "Proof of work vs proof of stake: a balanced comparison",
    seo_description:
      "Compare proof of work and proof of stake by energy use, participation, security and governance trade-offs.",
    coin_tags: ["BTC", "ETH", "ADA"],
    created_at: "2026-12-18T09:00:00.000Z",
    updated_at: "2026-12-18T15:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444419",
    title: "A careful checklist before you buy any token",
    slug: "a-careful-checklist-before-you-buy-any-token",
    summary:
      "Before buying a token, check what it does, who holds it, how it trades and what could go wrong. A short checklist can prevent expensive mistakes.",
    body_html: body([
      {
        paragraphs: [
          "It is easy to buy a token in seconds. It takes a little longer to understand what you own. That gap is where many avoidable losses begin.",
          "This checklist will not tell you what to buy. It will help you ask better questions before you risk money.",
        ],
      },
      {
        heading: "The project",
        list: [
          "Can you explain in one sentence what the token is used for?",
          "Does the project need a token to work, or is the token mainly a way to raise money?",
          "Who is building it, and what have they shipped before?",
          "Are the main risks described plainly, or only in fine print?",
        ],
      },
      {
        heading: "The token and the market",
        list: [
          "How much of the supply is held by the team, early investors and a few large wallets?",
          "When do locked tokens unlock, and how much selling could that create?",
          "Is there real trading volume on more than one reputable venue?",
          "Can you sell your position without moving the price sharply?",
        ],
      },
      {
        heading: "Your own limits",
        paragraphs: [
          "Decide how much you can afford to lose before you buy, not after. Use a small position if you are still learning. Keep your wallet keys private and be sceptical of anyone who promises guaranteed returns.",
        ],
        quote: "If you cannot explain the risk in two sentences, you are not ready to buy.",
      },
    ]),
    cover_image_url: IMG.learn,
    cover_image_alt: "Violet geometric blocks forming a chain over a dark grid",
    category_id: C.learn,
    author_id: A.jonah,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-17T09:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Crypto token checklist: 12 questions to ask before buying",
    seo_description:
      "Use this practical checklist to research a crypto token's use, team, supply, liquidity and risks before buying.",
    coin_tags: ["BTC", "ETH", "LINK"],
    created_at: "2026-12-16T18:00:00.000Z",
    updated_at: "2026-12-17T09:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444420",
    title: "The stablecoin yield map: where the returns actually come from",
    slug: "the-stablecoin-yield-map-where-the-returns-actually-come-from",
    summary:
      "Not all stablecoin yield is created equal. This draft guide separates payment for lending, incentives and leverage, and shows how to read the risks behind each rate.",
    body_html: body([
      {
        paragraphs: [
          "A yield number is the start of a question, not the answer. Before chasing a high rate on a stablecoin, it helps to know who is paying and why.",
        ],
      },
      {
        heading: "Three sources of yield",
        paragraphs: [
          "Lending yield comes from borrowers paying for capital. Incentive yield comes from a protocol distributing tokens to attract users. Leveraged yield comes from taking on more risk, often through looping or derivatives.",
          "The first is usually the most durable. The second can vanish when a campaign ends. The third can look safe right up until markets move against the position.",
        ],
      },
      {
        heading: "Questions to ask",
        list: [
          "Is the rate fixed or variable?",
          "Is the reward paid in the same stablecoin, or in a volatile token?",
          "What happens to the position if borrowing costs rise?",
          "How much of the pool is controlled by a few wallets?",
        ],
      },
      {
        paragraphs: [
          "This guide will be expanded with a full risk checklist before publication.",
        ],
      },
    ]),
    cover_image_url: IMG.vault,
    cover_image_alt: "Dark vault door with a violet circular lock and glass tokens",
    category_id: C.defi,
    author_id: A.sofia,
    status: "draft",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: null,
    scheduled_for: null,
    reading_minutes: 5,
    seo_title: "Stablecoin yield map: lending, incentives and leverage",
    seo_description:
      "Where does stablecoin yield come from? A draft guide to lending, incentives and leverage risk.",
    coin_tags: ["ETH"],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-23T15:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444421",
    title: "Five charts to watch as crypto enters the new year",
    slug: "five-charts-to-watch-as-crypto-enters-the-new-year",
    summary:
      "Liquidity, leverage, breadth, stablecoin supply and volatility tell a fuller story than price alone. These are the charts to keep on your desk for the weeks ahead.",
    body_html: body([
      {
        paragraphs: [
          "Price is the headline, but it is a poor early-warning system. As the calendar turns, these five charts offer a clearer view of the market's health.",
        ],
      },
      {
        heading: "The five charts",
        list: [
          "<strong>Market depth:</strong> Thin order books make every price move more violent.",
          "<strong>Leverage:</strong> Fast growth in open interest can signal speculative excess.",
          "<strong>Breadth:</strong> A rally led by a handful of tokens is easier to reverse.",
          "<strong>Stablecoin supply:</strong> Growth can signal new buying power entering the market.",
          "<strong>Realised volatility:</strong> Calm can be a base; it can also be a pause before a shock.",
        ],
      },
      {
        heading: "Read them together",
        paragraphs: [
          "No chart works alone. Rising prices with falling depth are fragile. Rising prices with steady leverage and broad participation are healthier. Stablecoin supply falling alongside weak breadth is a warning.",
          "Set a regular time to review the set. The goal is not to predict every move. It is to notice when the market's underlying conditions change.",
        ],
      },
    ]),
    cover_image_url: IMG.newyear,
    cover_image_alt: "Five glowing violet chart panels arranged over a dark horizon",
    category_id: C.markets,
    author_id: A.maya,
    status: "scheduled",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: null,
    scheduled_for: "2026-12-27T09:00:00.000Z",
    reading_minutes: 4,
    seo_title: "Five crypto charts to watch in the new year",
    seo_description:
      "Liquidity, leverage, breadth, stablecoin supply and volatility are the five charts to watch as crypto enters the new year.",
    coin_tags: ["BTC", "ETH", "SOL"],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-23T17:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444422",
    title: "Exchange reserves fall as long-term holders keep coins off markets",
    slug: "exchange-reserves-fall-as-long-term-holders-keep-coins-off-markets",
    summary:
      "More bitcoin and ether are sitting in wallets that rarely move. The trend points to a market where holders are less willing to sell into short-term swings.",
    body_html: body([
      {
        paragraphs: [
          "On-chain data shows a steady decline in coins held on centralised exchanges over the past quarter. The move is not sudden. It is a slow drift that has continued through both calm and volatile weeks.",
          "For analysts, the question is whether coins are leaving because holders expect higher prices, or because they are simply tired of counterparty risk. Both explanations fit parts of the data.",
        ],
      },
      {
        heading: "What falling reserves imply",
        paragraphs: [
          "Lower exchange balances usually mean less immediate selling pressure. They can also mean thinner liquidity during a shock, because fewer coins are available to trade at short notice.",
          "The balance between those two effects matters. A market with patient holders can still move fast if a large seller appears and depth is thin.",
        ],
      },
      {
        heading: "Reading the signal",
        list: [
          "<strong>Wallet age:</strong> Older coins staying put suggests conviction, not speculation.",
          "<strong>Exchange netflow:</strong> Sustained outflows are more meaningful than one large withdrawal.",
          "<strong>Stablecoin balances:</strong> Rising stablecoin reserves alongside falling coin reserves can hint at dry powder.",
        ],
      },
      {
        quote: "Supply that does not move is not gone. It is just waiting for a reason.",
      },
    ]),
    cover_image_url: IMG.vault,
    cover_image_alt: "Exchange reserves fall as long-term holders keep coins off markets",
    category_id: C.news,
    author_id: A.priya,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-24T00:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Exchange reserves fall as long-term holders keep coins off markets",
    seo_description:
      "More bitcoin and ether are sitting in wallets that rarely move. The trend points to a market where holders are less willing to sell into short-term swings.",
    coin_tags: ['BTC', 'ETH'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-24T00:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444423",
    title: "Custody providers add insurance layers as institutional demand grows",
    slug: "custody-providers-add-insurance-layers-as-institutional-demand-grows",
    summary:
      "Insurance against operational loss is becoming a standard part of crypto custody. The change reflects both client demand and a more mature risk culture.",
    body_html: body([
      {
        paragraphs: [
          "Institutional clients increasingly ask custody providers to show how a loss would be covered before they sign a contract. Insurance has moved from a nice-to-have to a standard line item in requests for proposal.",
          "The shift is partly driven by boards and risk committees that need a clear answer to a simple question: what happens if something goes wrong?",
        ],
      },
      {
        heading: "What is being insured",
        paragraphs: [
          "Policies vary. Some cover cold storage theft. Others extend to insider fraud, physical damage or errors in key management. Few cover market losses, which is the risk many clients still worry about most.",
          "Providers are also buying coverage for their own operations, not just for clients. That protects the business if a single incident would otherwise be fatal.",
        ],
      },
      {
        heading: "The limits",
        list: [
          "Insurance is only as good as the underwriting and the exclusions.",
          "Premiums rise with the size of the assets under custody.",
          "Some risks, like smart contract flaws, remain hard to insure at scale.",
        ],
      },
      {
        quote: "Insurance does not remove risk. It prices it and moves it to someone willing to hold it.",
      },
    ]),
    cover_image_url: IMG.custody,
    cover_image_alt: "Custody providers add insurance layers as institutional demand grows",
    category_id: C.news,
    author_id: A.priya,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-23T21:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Custody providers add insurance layers as institutional demand grows",
    seo_description:
      "Insurance against operational loss is becoming a standard part of crypto custody. The change reflects both client demand and a more mature risk culture.",
    coin_tags: ['BTC', 'ETH'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-23T21:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444424",
    title: "Mining firms diversify into high-performance computing",
    slug: "mining-firms-diversify-into-high-performance-computing",
    summary:
      "Several large miners are repurposing their power and cooling infrastructure for AI and data workloads. The move is a hedge against volatile block rewards.",
    body_html: body([
      {
        paragraphs: [
          "Bitcoin miners sit on cheap power, large sites and cooling systems that most data centres would envy. As block rewards fall and difficulty rises, some are turning that infrastructure toward high-performance computing.",
          "The logic is simple: sell compute instead of relying only on the lottery of mining.",
        ],
      },
      {
        heading: "Why miners are suited to it",
        paragraphs: [
          "Mining sites already have the power contracts and cooling. Converting them to host AI workloads is expensive but faster than building new data centres from scratch.",
          "The transition is not free. AI customers need different uptime guarantees and network links than a mining farm typically provides.",
        ],
      },
      {
        heading: "The open questions",
        list: [
          "Whether power contracts allow the switch without renegotiation.",
          "How quickly AI demand fills the new capacity.",
          "Whether mining economics recover and make the pivot look premature.",
        ],
      },
      {
        quote: "Infrastructure is a strategy. The question is which customer it serves best.",
      },
    ]),
    cover_image_url: IMG.mining,
    cover_image_alt: "Mining firms diversify into high-performance computing",
    category_id: C.news,
    author_id: A.priya,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-23T18:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Mining firms diversify into high-performance computing",
    seo_description:
      "Several large miners are repurposing their power and cooling infrastructure for AI and data workloads. The move is a hedge against volatile block rewards.",
    coin_tags: ['BTC'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-23T18:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444425",
    title: "Payment networks test stablecoin settlement behind the scenes",
    slug: "payment-networks-test-stablecoin-settlement-behind-the-scenes",
    summary:
      "Major payment processors are running pilots that settle merchant payments in stablecoins. Shoppers see nothing different.",
    body_html: body([
      {
        paragraphs: [
          "Stablecoin settlement is moving from experiments to production pilots. In these pilots, a card payment still looks like a card payment to the shopper, while the merchant receives funds faster through a stablecoin rail.",
          "The appeal for merchants is speed and cost. The appeal for processors is a new settlement layer that never sleeps.",
        ],
      },
      {
        heading: "What has to work",
        paragraphs: [
          "The hard part is connecting on-chain settlement to the older banking system without adding delays or new risks. Reconciliation, refunds and disputes all need to keep working.",
          "Consumer protection also matters. A payment that cannot be reversed needs clear warnings and a simple dispute process.",
        ],
      },
      {
        heading: "Where it could land",
        list: [
          "Cross-border merchant payouts.",
          "Treasury movement between subsidiaries.",
          "Weekend and holiday settlement gaps.",
        ],
      },
      {
        quote: "The best payment rail is the one nobody has to think about.",
      },
    ]),
    cover_image_url: IMG.payments,
    cover_image_alt: "Payment networks test stablecoin settlement behind the scenes",
    category_id: C.news,
    author_id: A.priya,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-23T15:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Payment networks test stablecoin settlement behind the scenes",
    seo_description:
      "Major payment processors are running pilots that settle merchant payments in stablecoins. Shoppers see nothing different.",
    coin_tags: ['BTC', 'LTC', 'BCH'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-23T15:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444426",
    title: "Tokenised fund assets cross a new milestone in assets under management",
    slug: "tokenised-fund-assets-cross-a-new-milestone-in-assets-under-management",
    summary:
      "Tokenised money-market and treasury funds are growing as institutions look for faster settlement and clearer records.",
    body_html: body([
      {
        paragraphs: [
          "Tokenised funds represent a traditional asset on a blockchain. The token is the easy part. The legal claim, the data feeding it and the settlement process are the real work.",
          "Growth in this corner of the market has been steady rather than explosive, which many observers see as a sign of genuine institutional interest.",
        ],
      },
      {
        heading: "What makes it real",
        paragraphs: [
          "Investors need to know which legal entity holds the asset, what rights the token gives them and how those rights are enforced if something goes wrong.",
          "Net asset values, interest payments and ownership records must be reported accurately and on time. Late or wrong data makes the on-chain product misleading no matter how clean the code looks.",
        ],
      },
      {
        heading: "Where demand comes from",
        list: [
          "<strong>Faster settlement:</strong> Transferring a fund position in minutes instead of days.",
          "<strong>Programmable collateral:</strong> Using tokenised assets in lending markets with clear rules.",
          "<strong>New distribution:</strong> Reaching investors outside a fund's home market.",
        ],
      },
      {
        quote: "On-chain does not mean risk-free. It means the record is shared and the rules are easier to inspect.",
      },
    ]),
    cover_image_url: IMG.rwa,
    cover_image_alt: "Tokenised fund assets cross a new milestone in assets under management",
    category_id: C.news,
    author_id: A.priya,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-23T12:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Tokenised fund assets cross a new milestone in assets under management",
    seo_description:
      "Tokenised money-market and treasury funds are growing as institutions look for faster settlement and clearer records.",
    coin_tags: ['ETH', 'LINK'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-23T12:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444427",
    title: "Security audit standards tighten after a year of exploits",
    slug: "security-audit-standards-tighten-after-a-year-of-exploits",
    summary:
      "Audit firms are raising the bar on what counts as a complete review. The change follows a string of costly smart contract failures.",
    body_html: body([
      {
        paragraphs: [
          "A code audit is not a guarantee. It is a review of a snapshot of code by a team with limited time. After a year of high-profile exploits, audit firms are redefining what a thorough review includes.",
          "The new standards focus on upgrade keys, oracle assumptions and the interaction between contracts, which is where many losses have occurred.",
        ],
      },
      {
        heading: "What is changing",
        paragraphs: [
          "More audits now include a review of governance and upgrade processes, not just the contract logic. Some firms are publishing their methodology so clients can compare scopes.",
          "There is also pressure to re-audit after any change, rather than treating the original report as still valid.",
        ],
      },
      {
        heading: "For users",
        list: [
          "Check when the audit was done and what version it covered.",
          "Look for whether upgrade keys are documented and timelocked.",
          "Prefer protocols that publish audit reports in full.",
        ],
      },
      {
        quote: "An audit is a snapshot. The code keeps moving after it.",
      },
    ]),
    cover_image_url: IMG.security,
    cover_image_alt: "Security audit standards tighten after a year of exploits",
    category_id: C.news,
    author_id: A.priya,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-23T09:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Security audit standards tighten after a year of exploits",
    seo_description:
      "Audit firms are raising the bar on what counts as a complete review. The change follows a string of costly smart contract failures.",
    coin_tags: ['ETH', 'SOL'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-23T09:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444428",
    title: "Blockchain networks report record uptime during a busy quarter",
    slug: "blockchain-networks-report-record-uptime-during-a-busy-quarter",
    summary:
      "Several major chains posted near-perfect uptime even as transaction counts rose. Reliability is becoming a selling point.",
    body_html: body([
      {
        paragraphs: [
          "Uptime is the share of time a service works as expected. For a payment network or trading venue, it is the difference between a product people rely on and a demo they tolerate.",
          "Several major chains reported near-perfect uptime through a quarter that included heavy traffic and market volatility.",
        ],
      },
      {
        heading: "Why it matters",
        paragraphs: [
          "Public blockchains are open to anyone, which makes them targets for spam and sudden demand spikes. A network that works on a quiet Tuesday can struggle when thousands of users act at once.",
          "Reliability will not replace price as a headline, but it decides which products still have users when the headline cycle turns.",
        ],
      },
      {
        heading: "Better questions for builders",
        list: [
          "What happens to fees when demand doubles in an hour?",
          "How quickly can the team diagnose a stuck transaction?",
          "Are there backup data sources for prices and balances?",
          "Does the app tell users the truth when a service is degraded?",
        ],
      },
      {
        quote: "Adoption starts with a click. It continues with the second click working too.",
      },
    ]),
    cover_image_url: IMG.network,
    cover_image_alt: "Blockchain networks report record uptime during a busy quarter",
    category_id: C.news,
    author_id: A.priya,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-23T06:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Blockchain networks report record uptime during a busy quarter",
    seo_description:
      "Several major chains posted near-perfect uptime even as transaction counts rose. Reliability is becoming a selling point.",
    coin_tags: ['ETH', 'SOL', 'ADA'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-23T06:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444429",
    title: "New analytics tools make on-chain data easier to read",
    slug: "new-analytics-tools-make-on-chain-data-easier-to-read",
    summary:
      "Better dashboards are lowering the barrier to reading blockchain data. The tools matter as much as the data itself.",
    body_html: body([
      {
        paragraphs: [
          "On-chain data is public but rarely readable. New analytics tools are turning raw transactions into charts and labels that non-specialists can use.",
          "The change is similar to what happened with web analytics: the data existed, but only a few people could act on it.",
        ],
      },
      {
        heading: "What the tools improve",
        paragraphs: [
          "Address clustering, token flow tracking and protocol revenue dashboards are becoming standard. Each one makes a different question easier to answer.",
          "The risk is over-reading a single metric. Good analysis still requires context and a sense of what the data cannot show.",
        ],
      },
      {
        heading: "A sensible approach",
        list: [
          "Use more than one data source to confirm a trend.",
          "Check whether a metric is denominated in tokens or dollars.",
          "Remember that on-chain data shows transfers, not intent.",
        ],
      },
      {
        quote: "Data does not speak for itself. Someone has to ask the right question.",
      },
    ]),
    cover_image_url: IMG.onchain,
    cover_image_alt: "New analytics tools make on-chain data easier to read",
    category_id: C.news,
    author_id: A.priya,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-23T03:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "New analytics tools make on-chain data easier to read",
    seo_description:
      "Better dashboards are lowering the barrier to reading blockchain data. The tools matter as much as the data itself.",
    coin_tags: ['ETH', 'LINK'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-23T03:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444430",
    title: "Crypto firms publish transparency reports on a regular schedule",
    slug: "crypto-firms-publish-transparency-reports-on-a-regular-schedule",
    summary:
      "Regular disclosure is becoming normal for exchanges and custodians. The reports cover reserves, incidents and governance.",
    body_html: body([
      {
        paragraphs: [
          "Transparency reports are moving from one-off events to a regular cadence. Exchanges and custodians now publish reserve attestations, incident reviews and governance updates on a schedule.",
          "The practice is partly competitive. Firms that disclose more often are finding it easier to win institutional business.",
        ],
      },
      {
        heading: "What good reports include",
        paragraphs: [
          "A useful report names what is covered, what is excluded and who verified it. It also explains changes since the last report rather than restating the same numbers.",
          "Readers should watch for gaps: a report that omits a key asset or a known incident is less useful than no report at all.",
        ],
      },
      {
        heading: "How to use them",
        list: [
          "Compare the same firm across several periods.",
          "Check whether liabilities are shown alongside assets.",
          "Look for a named auditor or attestation provider.",
        ],
      },
      {
        quote: "Disclosure is not a press release. It is a habit.",
      },
    ]),
    cover_image_url: IMG.charts,
    cover_image_alt: "Crypto firms publish transparency reports on a regular schedule",
    category_id: C.news,
    author_id: A.priya,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-23T00:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Crypto firms publish transparency reports on a regular schedule",
    seo_description:
      "Regular disclosure is becoming normal for exchanges and custodians. The reports cover reserves, incidents and governance.",
    coin_tags: ['BTC', 'ETH', 'BNB'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-23T00:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444431",
    title: "Wallet providers improve recovery options for everyday users",
    slug: "wallet-providers-improve-recovery-options-for-everyday-users",
    summary:
      "New recovery schemes aim to reduce the number of people who lose access to their funds. The designs balance security and usability.",
    body_html: body([
      {
        paragraphs: [
          "Losing a seed phrase can mean losing funds forever. Wallet providers are now offering recovery options that reduce that risk without giving up self-custody.",
          "The designs include social recovery, hardware backups and split secrets held by trusted contacts.",
        ],
      },
      {
        heading: "The trade-offs",
        paragraphs: [
          "Every recovery option adds a new trust assumption. Social recovery depends on the people you choose. Hardware backups depend on the device surviving.",
          "The best option is the one you can actually use under stress. A scheme you do not understand is not a backup.",
        ],
      },
      {
        heading: "Practical steps",
        list: [
          "Write the seed phrase by hand and verify it by restoring.",
          "Store the backup offline in more than one secure place.",
          "Test any recovery scheme before it holds meaningful funds.",
        ],
      },
      {
        quote: "Your seed phrase is not a password. It cannot be reset. It can only be kept or lost.",
      },
    ]),
    cover_image_url: IMG.security,
    cover_image_alt: "Wallet providers improve recovery options for everyday users",
    category_id: C.news,
    author_id: A.jonah,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-22T21:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Wallet providers improve recovery options for everyday users",
    seo_description:
      "New recovery schemes aim to reduce the number of people who lose access to their funds. The designs balance security and usability.",
    coin_tags: ['BTC', 'ETH', 'LTC'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-22T21:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444432",
    title: "Funding rates cool as leveraged longs step back",
    slug: "funding-rates-cool-as-leveraged-longs-step-back",
    summary:
      "The cost of holding bullish futures positions has fallen. The change suggests leverage is easing after a busy stretch.",
    body_html: body([
      {
        paragraphs: [
          "Funding rates are the periodic payments between long and short holders in perpetual futures. When they are high, bullish traders are paying up to stay long. When they cool, leverage is easing.",
          "A sustained drop in funding often follows a period where too many traders were positioned the same way.",
        ],
      },
      {
        heading: "Why it matters",
        paragraphs: [
          "High funding is a sign of crowded positioning, not of future direction. It tells you how expensive it is to hold a view, not whether the view is right.",
          "Cooling funding can clear the way for a healthier market, but it can also precede a move down if longs are closing rather than just paying less.",
        ],
      },
      {
        heading: "What to watch",
        list: [
          "<strong>Open interest:</strong> Rising open interest with flat prices can flag building tension.",
          "<strong>Liquidation clusters:</strong> Leverage has not gone away, it has moved to different venues.",
          "<strong>Spot volume:</strong> Whether real buying returns as leverage cools.",
        ],
      },
      {
        quote: "Leverage is a magnifying glass. Better plumbing does not change what it shows you.",
      },
    ]),
    cover_image_url: IMG.charts,
    cover_image_alt: "Funding rates cool as leveraged longs step back",
    category_id: C.markets,
    author_id: A.maya,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-22T18:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Funding rates cool as leveraged longs step back",
    seo_description:
      "The cost of holding bullish futures positions has fallen. The change suggests leverage is easing after a busy stretch.",
    coin_tags: ['BTC', 'ETH'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-22T18:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444433",
    title: "Market depth improves on major venues after a thin patch",
    slug: "market-depth-improves-on-major-venues-after-a-thin-patch",
    summary:
      "Order books on large exchanges are deeper than a month ago. The change reduces the chance of sudden price gaps.",
    body_html: body([
      {
        paragraphs: [
          "Market depth is how much buying and selling sits near the current price. Thin depth means smaller trades can move the market further.",
          "Depth on major venues has improved over the past month, which reduces the chance of sudden price gaps on ordinary-sized orders.",
        ],
      },
      {
        heading: "Why depth matters",
        paragraphs: [
          "A calm chart can hide fragile liquidity. Prices recover faster when depth is real, because buyers are already there.",
          "Traders who watch depth, not just price, can see where the market is fragile and where it is resilient.",
        ],
      },
      {
        heading: "How to read it",
        list: [
          "<strong>Market depth:</strong> How much buying and selling sits near the current price.",
          "<strong>Venue spread:</strong> When prices on major exchanges drift apart, it can signal that coins are moving less freely.",
          "<strong>Funding and basis:</strong> Extremes often flag crowded positioning.",
        ],
      },
      {
        quote: "A market is only as strong as the buyers who are still there when prices fall.",
      },
    ]),
    cover_image_url: IMG.markets,
    cover_image_alt: "Market depth improves on major venues after a thin patch",
    category_id: C.markets,
    author_id: A.maya,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-22T15:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Market depth improves on major venues after a thin patch",
    seo_description:
      "Order books on large exchanges are deeper than a month ago. The change reduces the chance of sudden price gaps.",
    coin_tags: ['BTC', 'ETH', 'SOL'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-22T15:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444434",
    title: "Altcoin breadth narrows as capital concentrates in large caps",
    slug: "altcoin-breadth-narrows-as-capital-concentrates-in-large-caps",
    summary:
      "Fewer tokens are participating in the latest move. Concentration can be a sign of caution, not strength.",
    body_html: body([
      {
        paragraphs: [
          "A healthy rotation lifts many quality tokens, not one or two. When a single coin runs while the rest of the market stalls, the move is often driven by a specific story or a squeeze in derivatives.",
          "Breadth has narrowed in recent weeks, with capital concentrating in the largest tokens.",
        ],
      },
      {
        heading: "What narrowing means",
        paragraphs: [
          "Narrow breadth is not automatically bearish. It can reflect a flight to quality during uncertainty. It can also mean the rally is running on fewer participants.",
          "The key is follow-through. After a strong day, do buyers return on the next pullback? Markets that hold higher lows tend to have steadier demand.",
        ],
      },
      {
        heading: "Three signals to watch",
        list: [
          "<strong>Breadth:</strong> How many tokens are rising together.",
          "<strong>Volume quality:</strong> Activity spread across several venues and sustained over days.",
          "<strong>Follow-through:</strong> Buyers returning on pullbacks.",
        ],
      },
      {
        quote: "Rotation is not a single day. It is a pattern of buyers showing up after the first burst of excitement fades.",
      },
    ]),
    cover_image_url: IMG.altcoins,
    cover_image_alt: "Altcoin breadth narrows as capital concentrates in large caps",
    category_id: C.markets,
    author_id: A.maya,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-22T12:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Altcoin breadth narrows as capital concentrates in large caps",
    seo_description:
      "Fewer tokens are participating in the latest move. Concentration can be a sign of caution, not strength.",
    coin_tags: ['SOL', 'XRP', 'ADA', 'LINK'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-22T12:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444435",
    title: "Stablecoin supply grows for the first time in months",
    slug: "stablecoin-supply-grows-for-the-first-time-in-months",
    summary:
      "The total value of dollar-linked tokens is rising again. The change may signal returning risk appetite.",
    body_html: body([
      {
        paragraphs: [
          "Stablecoin supply is a simple gauge of how much dry powder sits in crypto markets. Growth usually means new money entering or returning. Contraction means money leaving.",
          "After months of flat or falling supply, the total value of dollar-linked tokens is rising again.",
        ],
      },
      {
        heading: "How to read it",
        paragraphs: [
          "Rising supply alongside rising prices can suggest genuine inflows. Rising supply alongside flat prices can mean capital waiting for a trigger.",
          "The direction of supply matters more than the level. Trends in stablecoin balances often lead trends in risk assets by weeks.",
        ],
      },
      {
        heading: "Caveats",
        list: [
          "New stablecoins can inflate supply without new demand.",
          "Supply on one chain can grow while another shrinks.",
          "Regulatory pressure can move supply between issuers.",
        ],
      },
      {
        quote: "Liquidity is not one number. It is the sum of every venue and every wallet.",
      },
    ]),
    cover_image_url: IMG.charts,
    cover_image_alt: "Stablecoin supply grows for the first time in months",
    category_id: C.markets,
    author_id: A.maya,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-22T09:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Stablecoin supply grows for the first time in months",
    seo_description:
      "The total value of dollar-linked tokens is rising again. The change may signal returning risk appetite.",
    coin_tags: ['ETH', 'XRP', 'SOL'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-22T09:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444436",
    title: "Derivatives open interest climbs while spot stays quiet",
    slug: "derivatives-open-interest-climbs-while-spot-stays-quiet",
    summary:
      "Futures positions are growing faster than spot trading. The gap can build tension before a move.",
    body_html: body([
      {
        paragraphs: [
          "Open interest is the total size of outstanding futures contracts. When it rises while spot volume stays flat, it means traders are taking leveraged positions without much underlying buying.",
          "That gap can build tension. A move in either direction can force liquidations that amplify the initial move.",
        ],
      },
      {
        heading: "What it means",
        paragraphs: [
          "Rising open interest is not a direction signal. It is a measure of how much money is at risk. The direction depends on whether longs or shorts are dominant and how funding is priced.",
          "Markets with high open interest and neutral funding are often coiled, waiting for a catalyst.",
        ],
      },
      {
        heading: "Signals to track",
        list: [
          "<strong>Funding rates:</strong> The cost of staying leveraged and the mood of speculative traders.",
          "<strong>Liquidation clusters:</strong> Where forced selling would accelerate a move.",
          "<strong>Basis:</strong> The gap between futures and spot prices.",
        ],
      },
      {
        quote: "Open interest tells you how much is at stake. It does not tell you who is right.",
      },
    ]),
    cover_image_url: IMG.derivatives,
    cover_image_alt: "Derivatives open interest climbs while spot stays quiet",
    category_id: C.markets,
    author_id: A.maya,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-22T06:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Derivatives open interest climbs while spot stays quiet",
    seo_description:
      "Futures positions are growing faster than spot trading. The gap can build tension before a move.",
    coin_tags: ['BTC', 'ETH', 'BNB'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-22T06:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444437",
    title: "Bitcoin volatility compresses to multi-month lows",
    slug: "bitcoin-volatility-compresses-to-multi-month-lows",
    summary:
      "Price swings have narrowed sharply. Compression often precedes a larger move, but direction is not implied.",
    body_html: body([
      {
        paragraphs: [
          "Volatility is the size of price swings over a period. When it compresses to multi-month lows, the market is pricing in calm. That calm rarely lasts.",
          "Compression is not a prediction. It is a condition. Low volatility can be a base for a move up or a pause before a move down.",
        ],
      },
      {
        heading: "What calm weeks hide",
        paragraphs: [
          "Quiet markets are where ownership changes hands. Low volatility can hide steady accumulation, falling leverage and a more patient set of holders.",
          "It can also hide thinning liquidity, as market makers pull back when there is little to trade.",
        ],
      },
      {
        heading: "Three quiet signals",
        list: [
          "<strong>Lower funding costs:</strong> Traders paying less to hold bullish positions.",
          "<strong>Steady exchange balances:</strong> Coins not rushing toward exchanges to be sold.",
          "<strong>Narrower price ranges:</strong> Volatility compressing, often before a larger move.",
        ],
      },
      {
        quote: "Volatility gets the attention. Accumulation does the work.",
      },
    ]),
    cover_image_url: IMG.charts,
    cover_image_alt: "Bitcoin volatility compresses to multi-month lows",
    category_id: C.markets,
    author_id: A.maya,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-22T03:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Bitcoin volatility compresses to multi-month lows",
    seo_description:
      "Price swings have narrowed sharply. Compression often precedes a larger move, but direction is not implied.",
    coin_tags: ['BTC'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-22T03:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444438",
    title: "Over-the-counter desks report steady institutional flow",
    slug: "over-the-counter-desks-report-steady-institutional-flow",
    summary:
      "Large trades are being handled away from public order books. The flow is steady rather than dramatic.",
    body_html: body([
      {
        paragraphs: [
          "Over-the-counter desks handle large trades privately, away from public order books. Their flow is a window into what institutions are doing without broadcasting it.",
          "Recent reports suggest steady buying from long-term allocators, with little sign of panic selling.",
        ],
      },
      {
        heading: "Why OTC matters",
        paragraphs: [
          "Large orders on public venues move prices and leak information. OTC allows size to change hands quietly, which is why institutions prefer it.",
          "The trade-off is less transparency. The market only learns about the flow after the fact, if at all.",
        ],
      },
      {
        heading: "What it suggests",
        list: [
          "Patient accumulation rather than urgent buying.",
          "A preference for size over timing.",
          "Confidence that current levels are acceptable entry points.",
        ],
      },
      {
        quote: "The biggest trades are the ones you never see on a chart.",
      },
    ]),
    cover_image_url: IMG.vault,
    cover_image_alt: "Over-the-counter desks report steady institutional flow",
    category_id: C.markets,
    author_id: A.maya,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-22T00:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Over-the-counter desks report steady institutional flow",
    seo_description:
      "Large trades are being handled away from public order books. The flow is steady rather than dramatic.",
    coin_tags: ['BTC', 'ETH'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-22T00:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444439",
    title: "Cross-venue price gaps widen during a busy session",
    slug: "cross-venue-price-gaps-widen-during-a-busy-session",
    summary:
      "Prices on major exchanges drifted apart briefly. The gaps closed, but they reveal how coins move between venues.",
    body_html: body([
      {
        paragraphs: [
          "When prices on major exchanges drift apart, it can signal that coins are moving less freely between venues. The gaps usually close quickly, but the cause matters.",
          "Wide gaps often appear during busy sessions, when arbitrage is slow or capital is tied up.",
        ],
      },
      {
        heading: "Why the map matters",
        paragraphs: [
          "Bitcoin's market is now spread across spot exchanges, derivatives venues, funds and over-the-counter desks. A calm chart on one venue can hide stress on another.",
          "For long-term holders, the lesson is to treat liquidity as a risk gauge. Deep markets absorb shocks. Fragile ones amplify them.",
        ],
      },
      {
        heading: "How to read it",
        list: [
          "<strong>Market depth:</strong> How much buying and selling sits near the current price.",
          "<strong>Venue spread:</strong> Whether coins move freely between exchanges.",
          "<strong>Funding and basis:</strong> Whether traders are paying up for upside.",
        ],
      },
      {
        quote: "A market is only as strong as the buyers who are still there when prices fall.",
      },
    ]),
    cover_image_url: IMG.markets,
    cover_image_alt: "Cross-venue price gaps widen during a busy session",
    category_id: C.markets,
    author_id: A.maya,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-21T21:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Cross-venue price gaps widen during a busy session",
    seo_description:
      "Prices on major exchanges drifted apart briefly. The gaps closed, but they reveal how coins move between venues.",
    coin_tags: ['BTC', 'ETH', 'SOL'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-21T21:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444440",
    title: "Long-term holder supply reaches a new high",
    slug: "long-term-holder-supply-reaches-a-new-high",
    summary:
      "Coins that have not moved in over a year now make up a larger share of supply. The trend points to conviction.",
    body_html: body([
      {
        paragraphs: [
          "Long-term holders are addresses that have not moved their coins in over a year. Their share of supply reaching a new high suggests that more coins are in patient hands.",
          "The metric is slow-moving and noisy, but the direction has been consistent for months.",
        ],
      },
      {
        heading: "What it implies",
        paragraphs: [
          "A larger base of patient holders can reduce selling pressure during drawdowns. It can also reduce liquidity, because those coins are not available to trade.",
          "The balance between those two effects shapes how the market behaves under stress.",
        ],
      },
      {
        heading: "Caveats",
        list: [
          "Lost coins inflate the metric without representing conviction.",
          "The definition of long-term varies by analyst.",
          "The metric says nothing about future demand.",
        ],
      },
      {
        quote: "Supply that does not move is not gone. It is just waiting for a reason.",
      },
    ]),
    cover_image_url: IMG.vault,
    cover_image_alt: "Long-term holder supply reaches a new high",
    category_id: C.markets,
    author_id: A.maya,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-21T18:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Long-term holder supply reaches a new high",
    seo_description:
      "Coins that have not moved in over a year now make up a larger share of supply. The trend points to conviction.",
    coin_tags: ['BTC'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-21T18:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444441",
    title: "Options market shows growing demand for downside protection",
    slug: "options-market-shows-growing-demand-for-downside-protection",
    summary:
      "Put buying has increased relative to calls. Traders are paying more to hedge against a fall.",
    body_html: body([
      {
        paragraphs: [
          "The options market is where traders buy the right to buy or sell at a set price. When demand for puts rises relative to calls, it means more traders are paying for downside protection.",
          "That shift can reflect fear, but it can also reflect prudent hedging by holders who want to keep their positions.",
        ],
      },
      {
        heading: "How to read skew",
        paragraphs: [
          "Skew is the price difference between puts and calls at the same strike. When puts are more expensive, skew is negative. It is a measure of sentiment, not a prediction.",
          "Extreme skew often appears near turning points, when positioning has become one-sided.",
        ],
      },
      {
        heading: "What to watch",
        list: [
          "<strong>Implied volatility:</strong> How much movement the market expects.",
          "<strong>Open interest by strike:</strong> Where traders are concentrated.",
          "<strong>Expiry dates:</strong> When large positions roll off.",
        ],
      },
      {
        quote: "Options do not predict the future. They price the cost of being wrong.",
      },
    ]),
    cover_image_url: IMG.derivatives,
    cover_image_alt: "Options market shows growing demand for downside protection",
    category_id: C.markets,
    author_id: A.maya,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-21T15:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Options market shows growing demand for downside protection",
    seo_description:
      "Put buying has increased relative to calls. Traders are paying more to hedge against a fall.",
    coin_tags: ['BTC', 'ETH'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-21T15:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444442",
    title: "Regulators publish draft rules for crypto custody providers",
    slug: "regulators-publish-draft-rules-for-crypto-custody-providers",
    summary:
      "A new consultation sets out capital, audit and segregation requirements for firms that hold digital assets.",
    body_html: body([
      {
        paragraphs: [
          "Custody regulation has moved from discussion to draft. A new consultation sets out capital, audit and segregation requirements for firms that hold digital assets on behalf of clients.",
          "The draft reflects a view that custody is a financial service like any other, and should be supervised accordingly.",
        ],
      },
      {
        heading: "The three tests",
        paragraphs: [
          "First is reserve quality: whether the assets behind a token can be sold quickly without losing value. Second is redemption: whether holders can exit at par, including on stressful days. Third is disclosure: whether the public can see the composition clearly enough to judge it.",
          "Rules that look strict on paper can still fail in practice if they leave gaps between what is reported and what is actually held.",
        ],
      },
      {
        heading: "Who is affected",
        list: [
          "Custodians holding client assets.",
          "Exchanges that also custody.",
          "Funds using third-party custodians.",
        ],
      },
      {
        quote: "The interesting question is no longer who supports regulation. It is who can prove compliance when it is inconvenient.",
      },
    ]),
    cover_image_url: IMG.regulation,
    cover_image_alt: "Regulators publish draft rules for crypto custody providers",
    category_id: C.regulation,
    author_id: A.daniel,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-21T12:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Regulators publish draft rules for crypto custody providers",
    seo_description:
      "A new consultation sets out capital, audit and segregation requirements for firms that hold digital assets.",
    coin_tags: ['BTC', 'ETH'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-21T12:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444443",
    title: "Tax authority clarifies reporting for staking rewards",
    slug: "tax-authority-clarifies-reporting-for-staking-rewards",
    summary:
      "New guidance sets out when staking rewards become taxable and how to value them.",
    body_html: body([
      {
        paragraphs: [
          "Staking rewards have been a grey area for tax. New guidance sets out when they become taxable and how to value them, reducing uncertainty for holders and accountants.",
          "The direction is clear even where the details differ: tax authorities want the same kind of third-party reporting they already receive from banks and brokers.",
        ],
      },
      {
        heading: "What platforms can see",
        paragraphs: [
          "A centralised platform knows when an account earns a reward, what it received and when. It may not know the original cost basis if the asset came from another wallet.",
          "That gap is why cost basis remains the hard part. Reporting forms are a useful cross-check, not a replacement for your own records.",
        ],
      },
      {
        heading: "A simple routine",
        list: [
          "Download monthly statements from every platform you use.",
          "Record the date, amount and value of each reward.",
          "Keep wallet addresses and transfer records together with statements.",
          "Ask a qualified tax adviser about your own situation before filing.",
        ],
      },
      {
        quote: "Good records travel well. They make it easier to answer questions from a platform, an accountant or a tax authority.",
      },
    ]),
    cover_image_url: IMG.tax,
    cover_image_alt: "Tax authority clarifies reporting for staking rewards",
    category_id: C.regulation,
    author_id: A.daniel,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-21T09:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 5,
    seo_title: "Tax authority clarifies reporting for staking rewards",
    seo_description:
      "New guidance sets out when staking rewards become taxable and how to value them.",
    coin_tags: ['ETH', 'SOL', 'ADA'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-21T09:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444444",
    title: "Licensing clarity reshapes exchange competition",
    slug: "licensing-clarity-reshapes-exchange-competition",
    summary:
      "Clear routes to authorisation are changing how exchanges compete. The result is less talk about leaving markets.",
    body_html: body([
      {
        paragraphs: [
          "Crypto exchanges once treated regulation as a weather event: something to complain about and wait out. That has changed in markets where lawmakers have set out a clear route to authorisation.",
          "A licence is not a prize in itself. It is a set of rules that makes a business easier to value.",
        ],
      },
      {
        heading: "The cost of ambiguity",
        paragraphs: [
          "Unclear rules push firms to limit what they offer. A platform may list fewer tokens, restrict leverage or block certain customers because it cannot tell whether the service is allowed.",
          "Clear rules replace guesswork with disclosure and supervision.",
        ],
      },
      {
        heading: "What competition looks like after clarity",
        list: [
          "<strong>Controls:</strong> Stronger custody and market-surveillance systems become selling points.",
          "<strong>Product breadth:</strong> Firms can launch services when the rules are known.",
          "<strong>Cross-border access:</strong> Mutual recognition between regimes can reduce duplicate approvals.",
        ],
      },
      {
        quote: "Regulation does not decide who wins. It decides what the game is.",
      },
    ]),
    cover_image_url: IMG.regulation,
    cover_image_alt: "Licensing clarity reshapes exchange competition",
    category_id: C.regulation,
    author_id: A.daniel,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-21T06:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Licensing clarity reshapes exchange competition",
    seo_description:
      "Clear routes to authorisation are changing how exchanges compete. The result is less talk about leaving markets.",
    coin_tags: ['BNB', 'XRP', 'ADA'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-21T06:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444445",
    title: "Stablecoin rules move from drafts to detailed rulebooks",
    slug: "stablecoin-rules-move-from-drafts-to-detailed-rulebooks",
    summary:
      "Lawmakers have spent years debating stablecoins. The harder phase has started: turning principles into operational rules.",
    body_html: body([
      {
        paragraphs: [
          "Stablecoin policy has entered its operational phase. The question is no longer whether dollar-linked tokens should be regulated, but what a regulated issuer must hold, publish and promise to token holders.",
          "That shift brings familiar financial questions into a new setting.",
        ],
      },
      {
        heading: "The three tests",
        paragraphs: [
          "Reserve quality, redemption speed and disclosure. Rules that look strict on paper can still fail in practice if they leave gaps between what is reported and what is actually held.",
          "Detailed reporting and independent assurance are becoming central to the debate.",
        ],
      },
      {
        heading: "A split market",
        paragraphs: [
          "Large issuers with audited reserves may find compliance easier to absorb. Smaller tokens could face higher costs or lose access to major venues.",
          "Clear rules can also create room for new entrants that build compliance into the product from the start.",
        ],
      },
      {
        quote: "The interesting question is no longer who supports stablecoins. It is who can prove their reserves when it is inconvenient.",
      },
    ]),
    cover_image_url: IMG.policy,
    cover_image_alt: "Stablecoin rules move from drafts to detailed rulebooks",
    category_id: C.regulation,
    author_id: A.daniel,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-21T03:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Stablecoin rules move from drafts to detailed rulebooks",
    seo_description:
      "Lawmakers have spent years debating stablecoins. The harder phase has started: turning principles into operational rules.",
    coin_tags: ['ETH', 'XRP', 'SOL'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-21T03:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444446",
    title: "Court ruling clarifies treatment of crypto as property",
    slug: "court-ruling-clarifies-treatment-of-crypto-as-property",
    summary:
      "A judgment sets out how digital assets are treated in insolvency and enforcement. The clarity helps lenders and custodians.",
    body_html: body([
      {
        paragraphs: [
          "A recent judgment sets out how digital assets are treated in insolvency and enforcement proceedings. The clarity helps lenders, custodians and insolvency practitioners who have been working without a clear framework.",
          "The ruling treats crypto as property capable of being held on trust, which has practical consequences for how assets are recovered.",
        ],
      },
      {
        heading: "Why it matters",
        paragraphs: [
          "Without a clear property status, creditors in a failure have to argue about what they are owed. The ruling reduces that uncertainty, which should lower the cost of lending against digital assets.",
          "It also clarifies how custodians must segregate client assets, which feeds directly into custody regulation.",
        ],
      },
      {
        heading: "Open questions",
        list: [
          "How the ruling applies across different token types.",
          "Whether other jurisdictions follow the same approach.",
          "How enforcement works across borders.",
        ],
      },
      {
        quote: "Clarity is not the same as simplicity. But it is a start.",
      },
    ]),
    cover_image_url: IMG.regulation,
    cover_image_alt: "Court ruling clarifies treatment of crypto as property",
    category_id: C.regulation,
    author_id: A.daniel,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-21T00:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Court ruling clarifies treatment of crypto as property",
    seo_description:
      "A judgment sets out how digital assets are treated in insolvency and enforcement. The clarity helps lenders and custodians.",
    coin_tags: ['BTC', 'ETH'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-21T00:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444447",
    title: "Data protection rules applied to on-chain analytics",
    slug: "data-protection-rules-applied-to-on-chain-analytics",
    summary:
      "Regulators are examining how blockchain analytics firms handle personal data. The tension between transparency and privacy grows.",
    body_html: body([
      {
        paragraphs: [
          "Blockchain data is public, but linking addresses to people raises data protection questions. Regulators are now examining how analytics firms collect, store and share that information.",
          "The tension is between the transparency that makes blockchains useful and the privacy that individuals expect.",
        ],
      },
      {
        heading: "What is at stake",
        paragraphs: [
          "Analytics firms argue that they only handle pseudonymous data. Privacy advocates argue that clustering and labelling make identification easy in practice.",
          "The outcome will shape what on-chain research is possible and how it must be conducted.",
        ],
      },
      {
        heading: "Possible outcomes",
        list: [
          "Clearer rules on what counts as personal data on-chain.",
          "Requirements to delete or anonymise derived datasets.",
          "Limits on sharing labelled address databases.",
        ],
      },
      {
        quote: "Public data is not the same as public permission.",
      },
    ]),
    cover_image_url: IMG.policy,
    cover_image_alt: "Data protection rules applied to on-chain analytics",
    category_id: C.regulation,
    author_id: A.daniel,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-20T21:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Data protection rules applied to on-chain analytics",
    seo_description:
      "Regulators are examining how blockchain analytics firms handle personal data. The tension between transparency and privacy grows.",
    coin_tags: ['ETH', 'LINK'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-20T21:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444448",
    title: "Consumer protection rules target misleading crypto advertising",
    slug: "consumer-protection-rules-target-misleading-crypto-advertising",
    summary:
      "New standards require risk warnings and ban certain claims in crypto promotions.",
    body_html: body([
      {
        paragraphs: [
          "Advertising standards for crypto are tightening. New rules require clear risk warnings and ban certain claims, such as guarantees of returns or implications that crypto is safe.",
          "The change reflects a view that many promotions have understated the risks.",
        ],
      },
      {
        heading: "What is covered",
        paragraphs: [
          "The rules apply to paid promotions, influencer posts and platform ads. They require that risks be stated as prominently as benefits, and that any incentives be clearly disclosed.",
          "Enforcement is the hard part. Regulators are relying on platforms to police content at scale.",
        ],
      },
      {
        heading: "For readers",
        list: [
          "Treat any promise of guaranteed returns as a red flag.",
          "Check whether an influencer discloses payment.",
          "Look for the standard risk warning on any promotion.",
        ],
      },
      {
        quote: "If it sounds too good to be true, the small print will not save you.",
      },
    ]),
    cover_image_url: IMG.policy,
    cover_image_alt: "Consumer protection rules target misleading crypto advertising",
    category_id: C.regulation,
    author_id: A.daniel,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-20T18:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Consumer protection rules target misleading crypto advertising",
    seo_description:
      "New standards require risk warnings and ban certain claims in crypto promotions.",
    coin_tags: ['BTC', 'ETH', 'DOGE'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-20T18:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444449",
    title: "Cross-border framework for crypto assets gains support",
    slug: "cross-border-framework-for-crypto-assets-gains-support",
    summary:
      "More jurisdictions are backing a shared approach to supervising digital assets. Harmonisation remains slow.",
    body_html: body([
      {
        paragraphs: [
          "A shared approach to supervising crypto assets is gaining support among regulators. The idea is that consistent rules reduce arbitrage and make cross-border business easier.",
          "Progress is real but slow. Each jurisdiction has its own legal tradition and priorities.",
        ],
      },
      {
        heading: "What harmonisation would change",
        paragraphs: [
          "Firms could operate across borders with fewer duplicate approvals. Investors would face more consistent protections. Enforcement would be easier when problems span jurisdictions.",
          "The cost is that local flexibility is reduced, which some regulators resist.",
        ],
      },
      {
        heading: "Where it stalls",
        list: [
          "Disagreement over which assets are securities.",
          "Different timelines for implementation.",
          "Political pressure to favour domestic firms.",
        ],
      },
      {
        quote: "Regulation does not decide who wins. It decides what the game is.",
      },
    ]),
    cover_image_url: IMG.regulation,
    cover_image_alt: "Cross-border framework for crypto assets gains support",
    category_id: C.regulation,
    author_id: A.daniel,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-20T15:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Cross-border framework for crypto assets gains support",
    seo_description:
      "More jurisdictions are backing a shared approach to supervising digital assets. Harmonisation remains slow.",
    coin_tags: ['XRP', 'BNB', 'ADA'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-20T15:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444450",
    title: "Banking regulators set capital treatment for crypto holdings",
    slug: "banking-regulators-set-capital-treatment-for-crypto-holdings",
    summary:
      "Banks holding digital assets must set aside more capital. The rules aim to limit contagion.",
    body_html: body([
      {
        paragraphs: [
          "Banks that hold digital assets must now set aside more capital against those positions. The rules aim to limit contagion between crypto markets and the traditional financial system.",
          "The treatment is conservative, reflecting uncertainty about how crypto behaves under stress.",
        ],
      },
      {
        heading: "What it means for banks",
        paragraphs: [
          "Higher capital costs make direct crypto holdings less attractive for banks. Some will hold through subsidiaries or avoid the exposure entirely.",
          "Others may focus on custody and services rather than principal positions.",
        ],
      },
      {
        heading: "For the market",
        list: [
          "Less bank participation in spot markets.",
          "More reliance on non-bank custodians.",
          "Clearer rules that may attract cautious institutions over time.",
        ],
      },
      {
        quote: "Capital rules do not ban activity. They price it.",
      },
    ]),
    cover_image_url: IMG.vault,
    cover_image_alt: "Banking regulators set capital treatment for crypto holdings",
    category_id: C.regulation,
    author_id: A.daniel,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-20T12:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Banking regulators set capital treatment for crypto holdings",
    seo_description:
      "Banks holding digital assets must set aside more capital. The rules aim to limit contagion.",
    coin_tags: ['BTC', 'ETH'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-20T12:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444451",
    title: "Regulators require proof of reserves for stablecoin issuers",
    slug: "regulators-require-proof-of-reserves-for-stablecoin-issuers",
    summary:
      "Issuers must now show their reserves regularly and in detail. The standard mirrors money-market fund reporting.",
    body_html: body([
      {
        paragraphs: [
          "Stablecoin issuers must now show their reserves regularly and in detail. The standard mirrors money-market fund reporting, with frequent disclosure of composition and maturity.",
          "The change follows years of debate about what sits behind dollar-linked tokens.",
        ],
      },
      {
        heading: "What issuers must show",
        paragraphs: [
          "The assets held, their maturity and their issuer. Independent assurance is expected, not optional.",
          "Redemption terms must be stated clearly, including any delays or fees during stress.",
        ],
      },
      {
        heading: "Market effect",
        list: [
          "Higher compliance costs for smaller issuers.",
          "Greater trust in large issuers with audited reserves.",
          "Possible consolidation as costs bite.",
        ],
      },
      {
        quote: "The interesting question is no longer who supports stablecoins. It is who can prove their reserves when it is inconvenient.",
      },
    ]),
    cover_image_url: IMG.policy,
    cover_image_alt: "Regulators require proof of reserves for stablecoin issuers",
    category_id: C.regulation,
    author_id: A.daniel,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-20T09:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Regulators require proof of reserves for stablecoin issuers",
    seo_description:
      "Issuers must now show their reserves regularly and in detail. The standard mirrors money-market fund reporting.",
    coin_tags: ['ETH', 'XRP', 'SOL'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-20T09:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444452",
    title: "Lending protocols tighten collateral rules after stress test",
    slug: "lending-protocols-tighten-collateral-rules-after-stress-test",
    summary:
      "Major lending markets have raised collateral requirements and improved liquidation logic.",
    body_html: body([
      {
        paragraphs: [
          "DeFi lending markets have tightened collateral rules after a period of stress. The changes include higher collateral requirements, better liquidation logic and clearer risk parameters.",
          "The goal is to make the markets more predictable under pressure.",
        ],
      },
      {
        heading: "What changed",
        paragraphs: [
          "Collateral that was accepted at generous valuations is now haircut more heavily. Liquidation thresholds have been adjusted to give more buffer before forced selling.",
          "Some protocols have also added circuit breakers that pause activity during extreme conditions.",
        ],
      },
      {
        heading: "Why it matters",
        list: [
          "<strong>Stablecoin payments:</strong> Faster settlement for businesses operating across borders.",
          "<strong>Tokenised funds:</strong> Traditional assets with on-chain records.",
          "<strong>On-chain lending:</strong> Transparent credit markets with rules set in code.",
        ],
      },
      {
        quote: "Boring infrastructure is what lets ambitious products reach people who never plan to read a smart contract.",
      },
    ]),
    cover_image_url: IMG.defi,
    cover_image_alt: "Lending protocols tighten collateral rules after stress test",
    category_id: C.defi,
    author_id: A.sofia,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-20T06:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Lending protocols tighten collateral rules after stress test",
    seo_description:
      "Major lending markets have raised collateral requirements and improved liquidation logic.",
    coin_tags: ['ETH', 'LINK', 'ADA'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-20T06:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444453",
    title: "Liquid staking risks come into focus as adoption grows",
    slug: "liquid-staking-risks-come-into-focus-as-adoption-grows",
    summary:
      "Liquid staking has become a major part of DeFi. The next stage is about measuring the layered risks behind a receipt token.",
    body_html: body([
      {
        paragraphs: [
          "Liquid staking lets a holder earn rewards for helping secure a proof-of-stake network while keeping a tradable token that represents the staked position. It solved a real problem: locked capital.",
          "It also created a new chain of dependencies. The value of a liquid staking token depends on the validator, the protocol, the smart contracts and the market for the receipt token itself.",
        ],
      },
      {
        heading: "One asset, several layers",
        paragraphs: [
          "When a receipt token is used as collateral or deposited into another protocol, the same coins can support more than one position. That can improve capital efficiency, but losses can travel further than expected.",
          "Investors should ask whether the extra yield is paying for real additional activity or simply for accepting more risk.",
        ],
      },
      {
        heading: "Questions worth asking",
        list: [
          "Who operates the validators, and how are they chosen?",
          "Can the receipt token be redeemed quickly if markets are stressed?",
          "What happens if a lending market that accepts the token becomes illiquid?",
          "Are the smart contracts audited, and who can upgrade them?",
        ],
      },
      {
        quote: "Yield is a return for taking risk. The job is to know which risk you are being paid for.",
      },
    ]),
    cover_image_url: IMG.staking,
    cover_image_alt: "Liquid staking risks come into focus as adoption grows",
    category_id: C.defi,
    author_id: A.sofia,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-20T03:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 5,
    seo_title: "Liquid staking risks come into focus as adoption grows",
    seo_description:
      "Liquid staking has become a major part of DeFi. The next stage is about measuring the layered risks behind a receipt token.",
    coin_tags: ['ETH', 'SOL'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-20T03:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444454",
    title: "Decentralised exchanges improve capital efficiency",
    slug: "decentralised-exchanges-improve-capital-efficiency",
    summary:
      "New pool designs let liquidity providers earn more from the same capital. The trade-off is complexity.",
    body_html: body([
      {
        paragraphs: [
          "Decentralised exchanges have moved beyond simple constant-product pools. New designs concentrate liquidity around the current price, improving capital efficiency for providers.",
          "The result is deeper markets with less capital, but the mechanics are harder to understand and manage.",
        ],
      },
      {
        heading: "The trade-offs",
        paragraphs: [
          "Concentrated liquidity earns more fees when the price stays in range, but earns nothing when it leaves. Providers must actively manage their positions or accept lower returns.",
          "The complexity pushes many users toward managed vaults that handle rebalancing for a fee.",
        ],
      },
      {
        heading: "What to consider",
        list: [
          "How often the price leaves your chosen range.",
          "The cost of rebalancing versus the fees earned.",
          "Whether a managed vault's fee is worth the convenience.",
        ],
      },
      {
        quote: "Capital efficiency is a tool. It rewards attention and punishes neglect.",
      },
    ]),
    cover_image_url: IMG.defi,
    cover_image_alt: "Decentralised exchanges improve capital efficiency",
    category_id: C.defi,
    author_id: A.sofia,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-20T00:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Decentralised exchanges improve capital efficiency",
    seo_description:
      "New pool designs let liquidity providers earn more from the same capital. The trade-off is complexity.",
    coin_tags: ['ETH', 'LINK', 'XRP'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-20T00:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444455",
    title: "Real-world assets move from pilots to production",
    slug: "real-world-assets-move-from-pilots-to-production",
    summary:
      "Tokenised funds and credit are moving from experiments to live products. The hard work is the legal claim and the data.",
    body_html: body([
      {
        paragraphs: [
          "Tokenising a real-world asset means putting a digital token on a blockchain that represents a claim on something outside it. The token is the easy part. The legal claim and the data feeding it are the real work.",
          "The sector is moving from pilots to production, with several live products now holding meaningful assets.",
        ],
      },
      {
        heading: "What makes it real",
        paragraphs: [
          "A token is only as good as the contract behind it. Investors need to know which legal entity holds the asset, what rights the token gives them and how those rights are enforced.",
          "Net asset values, interest payments and ownership records must be reported accurately and on time.",
        ],
      },
      {
        heading: "Where demand comes from",
        list: [
          "<strong>Faster settlement:</strong> Transferring a fund position in minutes instead of days.",
          "<strong>Programmable collateral:</strong> Using tokenised assets in lending markets with clear rules.",
          "<strong>New distribution:</strong> Reaching investors outside a fund's home market.",
        ],
      },
      {
        quote: "On-chain does not mean risk-free. It means the record is shared and the rules are easier to inspect.",
      },
    ]),
    cover_image_url: IMG.rwa,
    cover_image_alt: "Real-world assets move from pilots to production",
    category_id: C.defi,
    author_id: A.sofia,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-19T21:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Real-world assets move from pilots to production",
    seo_description:
      "Tokenised funds and credit are moving from experiments to live products. The hard work is the legal claim and the data.",
    coin_tags: ['LINK', 'XRP', 'ETH'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-19T21:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444456",
    title: "Stablecoin payments gain traction for cross-border business",
    slug: "stablecoin-payments-gain-traction-for-cross-border-business",
    summary:
      "Businesses are using stablecoins to settle international invoices faster. The appeal is speed and predictable cost.",
    body_html: body([
      {
        paragraphs: [
          "Cross-border payments through traditional rails can take days and cost a percentage of the amount. Stablecoins settle in minutes at a fraction of the cost.",
          "Businesses with international suppliers or customers are starting to use them for routine invoices.",
        ],
      },
      {
        heading: "What merchants need",
        paragraphs: [
          "Predictable settlement, so cash flow is easy to plan. Low failure rates, including during busy periods. Clear records for accounting, refunds and disputes. A way to reduce exposure to token price moves between checkout and settlement.",
          "The experience should be ordinary. The digital asset activity happens behind the scenes.",
        ],
      },
      {
        heading: "The parts still being built",
        list: [
          "Connecting on-chain settlement to the older banking system without adding delays.",
          "Strong controls over who can move funds and when.",
          "Clear dispute processes for payments that cannot be reversed.",
        ],
      },
      {
        quote: "The best payment rail is the one nobody has to think about.",
      },
    ]),
    cover_image_url: IMG.payments,
    cover_image_alt: "Stablecoin payments gain traction for cross-border business",
    category_id: C.defi,
    author_id: A.sofia,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-19T18:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Stablecoin payments gain traction for cross-border business",
    seo_description:
      "Businesses are using stablecoins to settle international invoices faster. The appeal is speed and predictable cost.",
    coin_tags: ['ETH', 'XRP', 'LTC'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-19T18:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444457",
    title: "On-chain credit markets expand beyond over-collateralised loans",
    slug: "on-chain-credit-markets-expand-beyond-over-collateralised-loans",
    summary:
      "New protocols are experimenting with under-collateralised lending based on reputation and cash flow.",
    body_html: body([
      {
        paragraphs: [
          "DeFi lending has mostly required borrowers to lock up more collateral than they borrow. New protocols are experimenting with under-collateralised lending based on reputation, cash flow or off-chain data.",
          "The shift is significant because it moves DeFi closer to traditional credit, where trust and assessment matter.",
        ],
      },
      {
        heading: "How it works",
        paragraphs: [
          "Borrowers provide identity or revenue data, sometimes through zero-knowledge proofs that keep details private. Lenders price the risk and set terms. Defaults are handled through on-chain enforcement or off-chain legal agreements.",
          "The models are early and largely untested at scale.",
        ],
      },
      {
        heading: "Risks",
        list: [
          "Default rates in stress are unknown.",
          "Identity and reputation systems can be gamed.",
          "Legal enforcement across borders is uncertain.",
        ],
      },
      {
        quote: "Credit is trust made measurable. On-chain credit is still learning how to measure.",
      },
    ]),
    cover_image_url: IMG.onchain,
    cover_image_alt: "On-chain credit markets expand beyond over-collateralised loans",
    category_id: C.defi,
    author_id: A.sofia,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-19T15:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "On-chain credit markets expand beyond over-collateralised loans",
    seo_description:
      "New protocols are experimenting with under-collateralised lending based on reputation and cash flow.",
    coin_tags: ['ETH', 'LINK'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-19T15:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444458",
    title: "Automated market makers handle a record share of trading",
    slug: "automated-market-makers-handle-a-record-share-of-trading",
    summary:
      "AMMs now process a large share of crypto trading volume. The model has proven durable.",
    body_html: body([
      {
        paragraphs: [
          "Automated market makers replace order books with liquidity pools and pricing curves. They now handle a large share of crypto trading volume, particularly for tokens that lack deep order books.",
          "The model has proven durable, but it is not free of risk.",
        ],
      },
      {
        heading: "How AMMs price trades",
        paragraphs: [
          "A pricing curve sets the price based on the ratio of tokens in the pool. Large trades move the price along the curve, which is why deep pools matter.",
          "Liquidity providers earn fees from trades, but face impermanent loss when prices move.",
        ],
      },
      {
        heading: "What to consider",
        list: [
          "Pool depth and the size of your trade.",
          "Fee tiers and expected volume.",
          "The risk of impermanent loss versus fee income.",
        ],
      },
      {
        quote: "An AMM is a market that runs on rules, not on quotes.",
      },
    ]),
    cover_image_url: IMG.charts,
    cover_image_alt: "Automated market makers handle a record share of trading",
    category_id: C.defi,
    author_id: A.sofia,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-19T12:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Automated market makers handle a record share of trading",
    seo_description:
      "AMMs now process a large share of crypto trading volume. The model has proven durable.",
    coin_tags: ['ETH', 'SOL', 'BNB'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-19T12:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444459",
    title: "Yield farming matures into structured products",
    slug: "yield-farming-matures-into-structured-products",
    summary:
      "Early yield farming was chaotic. New products package yields into clearer, more predictable structures.",
    body_html: body([
      {
        paragraphs: [
          "Yield farming began as a race for the highest advertised return. It is now maturing into structured products that package yields into clearer, more predictable structures.",
          "The shift reflects both user demand for clarity and the reality that unsustainable yields collapse.",
        ],
      },
      {
        heading: "What the new products do",
        paragraphs: [
          "They split returns into tranches, separate principal from yield, or automate compounding. Each design makes the risk profile more explicit.",
          "The cost is complexity and fees, which can eat into returns.",
        ],
      },
      {
        heading: "Questions to ask",
        list: [
          "Where does the yield come from?",
          "What happens if the underlying protocol fails?",
          "What are the total fees, including hidden ones?",
        ],
      },
      {
        quote: "Yield is a return for taking risk. The job is to know which risk you are being paid for.",
      },
    ]),
    cover_image_url: IMG.defi,
    cover_image_alt: "Yield farming matures into structured products",
    category_id: C.defi,
    author_id: A.sofia,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-19T09:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Yield farming matures into structured products",
    seo_description:
      "Early yield farming was chaotic. New products package yields into clearer, more predictable structures.",
    coin_tags: ['ETH', 'LINK', 'ADA'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-19T09:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444460",
    title: "Cross-chain bridges improve security after high-profile failures",
    slug: "cross-chain-bridges-improve-security-after-high-profile-failures",
    summary:
      "Bridge protocols are adding new safeguards after a series of costly exploits. The goal is to make cross-chain transfers safer.",
    body_html: body([
      {
        paragraphs: [
          "Cross-chain bridges move assets between blockchains. They have been a frequent target for attackers, with several high-profile failures. New safeguards are now being added to make transfers safer.",
          "The improvements include better validation, rate limits and insurance funds.",
        ],
      },
      {
        heading: "Why bridges are hard",
        paragraphs: [
          "A bridge must verify what happened on one chain and reflect it on another. That requires trusting validators, oracles or light clients, each with its own failure modes.",
          "The complexity means that even well-audited bridges can be exploited through edge cases.",
        ],
      },
      {
        heading: "Safer practices",
        list: [
          "Use bridges with a track record and published audits.",
          "Prefer native assets over wrapped ones where possible.",
          "Move only what you need, when you need it.",
        ],
      },
      {
        quote: "A bridge is a bet on two chains and the code between them.",
      },
    ]),
    cover_image_url: IMG.network,
    cover_image_alt: "Cross-chain bridges improve security after high-profile failures",
    category_id: C.defi,
    author_id: A.sofia,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-19T06:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Cross-chain bridges improve security after high-profile failures",
    seo_description:
      "Bridge protocols are adding new safeguards after a series of costly exploits. The goal is to make cross-chain transfers safer.",
    coin_tags: ['ETH', 'SOL', 'XRP'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-19T06:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444461",
    title: "On-chain identity standards begin to take shape",
    slug: "on-chain-identity-standards-begin-to-take-shape",
    summary:
      "Projects are working on portable identity that works across protocols. Privacy and usability remain open questions.",
    body_html: body([
      {
        paragraphs: [
          "On-chain identity aims to let users prove something about themselves, such as being human or holding a credential, without revealing everything. Several standards are now being developed.",
          "The goal is portability: an identity that works across protocols rather than being locked to one app.",
        ],
      },
      {
        heading: "Why it matters",
        paragraphs: [
          "Better identity could reduce fraud, enable under-collateralised lending and improve governance. It could also enable surveillance if designed poorly.",
          "Privacy and usability remain open questions. The systems must be simple enough for ordinary users and private enough to be acceptable.",
        ],
      },
      {
        heading: "Open questions",
        list: [
          "How much data should be revealed?",
          "Who issues and revokes credentials?",
          "How do you recover an identity if keys are lost?",
        ],
      },
      {
        quote: "Identity is a tool. The design decides whether it serves the user or the platform.",
      },
    ]),
    cover_image_url: IMG.onchain,
    cover_image_alt: "On-chain identity standards begin to take shape",
    category_id: C.defi,
    author_id: A.sofia,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-19T03:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "On-chain identity standards begin to take shape",
    seo_description:
      "Projects are working on portable identity that works across protocols. Privacy and usability remain open questions.",
    coin_tags: ['ETH', 'LINK'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-19T03:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444463",
    title: "What is a stablecoin? A plain-English guide",
    slug: "what-is-a-stablecoin-a-plain-english-guide",
    summary:
      "Stablecoins are tokens designed to hold a steady value, usually one dollar. Here is how they work and where the risks are.",
    body_html: body([
      {
        paragraphs: [
          "A stablecoin is a token designed to hold a steady value, usually one dollar. It is the bridge between the crypto economy and ordinary money.",
          "Stablecoins make it possible to move dollars on a blockchain, which enables fast, cheap transfers and DeFi applications.",
        ],
      },
      {
        heading: "How they hold their peg",
        paragraphs: [
          "Some are backed by reserves of cash and short-term bonds. Others use crypto collateral or algorithmic mechanisms. Each approach has different risks.",
          "Reserve-backed coins are the most common and the easiest to understand. The question is whether the reserves are real and accessible.",
        ],
      },
      {
        heading: "Risks to know",
        list: [
          "Whether reserves are audited and segregated.",
          "How quickly you can redeem for dollars.",
          "Whether the issuer can freeze or blacklist addresses.",
          "Regulatory changes that could affect availability.",
        ],
      },
      {
        quote: "A stablecoin is only as stable as the system behind it.",
      },
    ]),
    cover_image_url: IMG.learn,
    cover_image_alt: "What is a stablecoin? A plain-English guide",
    category_id: C.learn,
    author_id: A.jonah,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-18T21:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 5,
    seo_title: "What is a stablecoin? A plain-English guide",
    seo_description:
      "Stablecoins are tokens designed to hold a steady value, usually one dollar. Here is how they work and where the risks are.",
    coin_tags: ['ETH', 'XRP', 'SOL'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-18T21:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444464",
    title: "Understanding support and resistance in crypto charts",
    slug: "understanding-support-and-resistance-in-crypto-charts",
    summary:
      "How support and resistance levels form on crypto charts and how traders use them.",
    body_html: body([
      {
        paragraphs: [
          "A candlestick shows four prices for a period: open, high, low and close. The body shows the open and close. The wicks show the high and low.",
          "The colour shows whether the price rose or fell. That is most of what you need.",
        ],
      },
      {
        heading: "What the shape tells you",
        paragraphs: [
          "A long body means a strong move. A short body with long wicks means indecision. A doji, where open and close are nearly equal, means neither side won the period.",
          "These patterns are descriptive, not predictive. They describe what happened, not what will happen.",
        ],
      },
      {
        heading: "Common mistakes",
        list: [
          "Reading every pattern as a signal.",
          "Ignoring the timeframe. A pattern on a five-minute chart means less than on a weekly chart.",
          "Trading on candlesticks alone without context.",
        ],
      },
      {
        quote: "A chart is a record of decisions. It is not a forecast.",
      },
    ]),
    cover_image_url: IMG.charts,
    cover_image_alt: "How to read a crypto candlestick chart in five minutes",
    category_id: C.learn,
    author_id: A.jonah,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-18T18:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "Understanding support and resistance in crypto charts",
    seo_description:
      "Candlesticks pack a lot of information into a simple shape. Here is how to read them without overthinking.",
    coin_tags: ['BTC', 'ETH'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-18T18:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444465",
    title: "How to store a seed phrase safely: a practical guide",
    slug: "seed-phrases-explained-how-to-protect-your-crypto-without-losing-access-v2",
    summary:
      "A practical guide to backing up a crypto wallet's seed phrase offline without losing access.",
    body_html: body([
      {
        paragraphs: [
          "A seed phrase is a list of words, usually twelve or twenty-four, that can rebuild a crypto wallet's keys. Anyone who has the phrase can move the funds. That makes it powerful and dangerous at the same time.",
          "Treat it like the key to a safe: useful only if it stays private and survives a fire, flood or lost bag.",
        ],
      },
      {
        heading: "What to do",
        list: [
          "Write the words by hand, in order, and check them twice.",
          "Store the backup offline in more than one secure place, ideally in different buildings.",
          "Never type the phrase into a website, chat, email or app that asks for it.",
          "Never take a photo of it or save it in cloud notes.",
          "Consider a metal backup if fire or water is a serious risk.",
        ],
      },
      {
        heading: "What to avoid",
        paragraphs: [
          "No legitimate support agent needs your seed phrase. No giveaway needs it. No wallet upgrade needs it. If someone asks, it is a scam, even if the request looks official.",
          "Be careful with split backups and clever schemes you do not fully understand. A backup you cannot restore under stress is not a backup.",
        ],
      },
      {
        quote: "Your seed phrase is not a password. It cannot be reset. It can only be kept or lost.",
      },
    ]),
    cover_image_url: IMG.security,
    cover_image_alt: "Seed phrases, explained: how to protect your crypto without losing access",
    category_id: C.learn,
    author_id: A.jonah,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-18T15:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 5,
    seo_title: "How to store a seed phrase safely",
    seo_description:
      "A seed phrase is a backup for a crypto wallet. Store it offline, never share it and understand that losing it can mean losing the funds.",
    coin_tags: ['BTC', 'ETH', 'LTC'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-18T15:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444409",
    title: "What is a blockchain? A plain-English guide for curious readers",
    slug: "what-is-a-blockchain-a-plain-english-guide-for-curious-readers",
    summary:
      "A blockchain is a shared record that many computers keep in sync. This guide explains blocks, hashes, consensus and why the idea matters.",
    body_html: body([
      {
        paragraphs: [
          "A blockchain is a record of transactions that many computers hold and update together. Instead of one company keeping the only copy, the same history is spread across a network and checked by its participants.",
          "That is the core idea. Everything else, from bitcoin to smart contracts, builds on it.",
        ],
      },
      {
        heading: "Blocks and chains",
        paragraphs: [
          "New transactions are grouped into a block. Each block contains a fingerprint, called a hash, of the block before it. Change an old transaction and its fingerprint changes, which breaks the link to every block that follows.",
          "This makes history expensive to rewrite. A dishonest participant would need to redo the work for every later block while the rest of the network keeps extending the real chain.",
        ],
      },
      {
        heading: "Who decides what is true?",
        paragraphs: [
          "A rule set called consensus decides which blocks the network accepts. Bitcoin uses proof of work, where miners spend computing power. Many other networks use proof of stake, where validators lock up coins and are rewarded or penalised based on their behaviour.",
          "Different methods have different trade-offs in speed, energy use and who can participate. There is no single best design for every purpose.",
        ],
      },
      {
        quote: "A blockchain does not remove trust. It moves trust into rules that everyone can inspect.",
      },
    ]),
    cover_image_url: IMG.learn,
    cover_image_alt: "What is a blockchain? A plain-English guide for curious readers",
    category_id: C.learn,
    author_id: A.jonah,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-18T12:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 5,
    seo_title: "What is a blockchain? A plain-English guide for curious readers",
    seo_description:
      "A blockchain is a shared record that many computers keep in sync. This guide explains blocks, hashes, consensus and why the idea matters.",
    coin_tags: ['BTC', 'ETH'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-18T12:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444467",
    title: "What is DeFi? A beginner's guide to decentralised finance",
    slug: "what-is-defi-a-beginner-s-guide-to-decentralised-finance",
    summary:
      "DeFi replaces traditional financial intermediaries with smart contracts. Here is how it works and what to watch.",
    body_html: body([
      {
        paragraphs: [
          "Decentralised finance, or DeFi, replaces traditional financial intermediaries with smart contracts. Instead of a bank holding your money and setting terms, code on a blockchain does it.",
          "The result is a set of financial services that are open to anyone with an internet connection and a wallet.",
        ],
      },
      {
        heading: "Core building blocks",
        paragraphs: [
          "Lending markets let you borrow against collateral. Decentralised exchanges let you swap tokens without a broker. Stablecoins provide a dollar-like unit of account on-chain.",
          "Each of these can be combined with others, which is both the power and the complexity of DeFi.",
        ],
      },
      {
        heading: "Risks to understand",
        list: [
          "Smart contract bugs that can drain funds.",
          "Oracles that report wrong prices.",
          "Governance that can change the rules.",
          "Impermanent loss in liquidity pools.",
        ],
      },
      {
        quote: "DeFi does not remove risk. It makes the rules visible and the losses immediate.",
      },
    ]),
    cover_image_url: IMG.defi,
    cover_image_alt: "What is DeFi? A beginner's guide to decentralised finance",
    category_id: C.learn,
    author_id: A.jonah,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-18T09:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 5,
    seo_title: "What is DeFi? A beginner's guide to decentralised finance",
    seo_description:
      "DeFi replaces traditional financial intermediaries with smart contracts. Here is how it works and what to watch.",
    coin_tags: ['ETH', 'LINK'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-18T09:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444468",
    title: "How to keep your crypto safe: a practical security checklist",
    slug: "how-to-keep-your-crypto-safe-a-practical-security-checklist",
    summary:
      "Most losses come from simple mistakes, not sophisticated attacks. A short checklist covers most of the risk.",
    body_html: body([
      {
        paragraphs: [
          "Most crypto losses come from simple mistakes: phishing links, fake apps and shared seed phrases. Sophisticated attacks are real but rare. A short checklist covers most of the risk.",
          "Security is a habit, not a product. The goal is to make the safe path the easy path.",
        ],
      },
      {
        heading: "The checklist",
        list: [
          "Use a hardware wallet for meaningful amounts.",
          "Verify every address before sending.",
          "Bookmark official sites and use them, not search results.",
          "Never share your seed phrase with anyone, for any reason.",
          "Keep software updated and download wallets only from official sources.",
          "Use a separate device or profile for crypto activity.",
        ],
      },
      {
        heading: "If something goes wrong",
        paragraphs: [
          "Act quickly. Move remaining funds to a new wallet if you suspect a compromise. Report the incident to the platform involved.",
          "Recovery is rare, but fast action improves the odds.",
        ],
      },
      {
        quote: "Security is not about being unbreakable. It is about being harder to break than the next target.",
      },
    ]),
    cover_image_url: IMG.security,
    cover_image_alt: "How to keep your crypto safe: a practical security checklist",
    category_id: C.learn,
    author_id: A.jonah,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-18T06:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "How to keep your crypto safe: a practical security checklist",
    seo_description:
      "Most losses come from simple mistakes, not sophisticated attacks. A short checklist covers most of the risk.",
    coin_tags: ['BTC', 'ETH', 'LTC'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-18T06:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444469",
    title: "What are gas fees and why do they matter?",
    slug: "what-are-gas-fees-and-why-do-they-matter",
    summary:
      "Gas fees are the cost of using a blockchain. They pay for computation and keep the network secure.",
    body_html: body([
      {
        paragraphs: [
          "Gas fees are the cost of using a blockchain. Every transaction, from a simple transfer to a complex smart contract call, consumes computation, and computation costs money.",
          "Fees pay the validators or miners who process and secure the network. They also ration scarce block space.",
        ],
      },
      {
        heading: "Why fees spike",
        paragraphs: [
          "When many users want to transact at once, block space becomes scarce and fees rise. This is how the network prevents spam and prioritises urgent transactions.",
          "Fees are not arbitrary. They reflect real demand for a limited resource.",
        ],
      },
      {
        heading: "How to manage them",
        list: [
          "Transact during quieter periods when possible.",
          "Use layer-2 networks for frequent small transactions.",
          "Set fee limits and be patient rather than overpaying.",
          "Check whether a transaction is worth the fee before confirming.",
        ],
      },
      {
        quote: "Gas is the price of shared computation. It is high when everyone wants it at once.",
      },
    ]),
    cover_image_url: IMG.network,
    cover_image_alt: "What are gas fees and why do they matter?",
    category_id: C.learn,
    author_id: A.jonah,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-18T03:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "What are gas fees and why do they matter?",
    seo_description:
      "Gas fees are the cost of using a blockchain. They pay for computation and keep the network secure.",
    coin_tags: ['ETH', 'SOL'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-18T03:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444470",
    title: "How to spot a crypto scam before it costs you money",
    slug: "how-to-spot-a-crypto-scam-before-it-costs-you-money",
    summary:
      "Scams follow patterns. Knowing the patterns is the best defence.",
    body_html: body([
      {
        paragraphs: [
          "Crypto scams follow patterns. Knowing the patterns is the best defence, because the tactics repeat even as the details change.",
          "Most scams exploit urgency, trust or greed. They ask you to act quickly, trust an authority or chase a return that sounds too good to be true.",
        ],
      },
      {
        heading: "Common patterns",
        list: [
          "Guaranteed returns or risk-free profits.",
          "Requests for your seed phrase or private keys.",
          "Impersonation of support staff, celebrities or exchanges.",
          "Fake airdrops that require you to connect a wallet to a suspicious site.",
          "Pump-and-dump schemes in thinly traded tokens.",
        ],
      },
      {
        heading: "How to verify",
        paragraphs: [
          "Pause before acting. Check official channels independently, not through links provided by the person contacting you.",
          "If an offer requires you to send crypto first to receive more back, it is a scam. There are no exceptions.",
        ],
      },
      {
        quote: "Urgency is the scammer's best tool. Slowing down is yours.",
      },
    ]),
    cover_image_url: IMG.security,
    cover_image_alt: "How to spot a crypto scam before it costs you money",
    category_id: C.learn,
    author_id: A.jonah,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-18T00:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "How to spot a crypto scam before it costs you money",
    seo_description:
      "Scams follow patterns. Knowing the patterns is the best defence.",
    coin_tags: ['BTC', 'ETH', 'DOGE'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-18T00:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444471",
    title: "What is a liquidity pool and how does it work?",
    slug: "what-is-a-liquidity-pool-and-how-does-it-work",
    summary:
      "Liquidity pools are the engine behind decentralised exchanges. Here is how they price trades and reward providers.",
    body_html: body([
      {
        paragraphs: [
          "A liquidity pool is a smart contract that holds two or more tokens and lets users trade between them. It is the engine behind most decentralised exchanges.",
          "Instead of matching buyers and sellers through an order book, the pool uses a pricing curve to set the exchange rate.",
        ],
      },
      {
        heading: "How pricing works",
        paragraphs: [
          "The simplest pools use a constant product formula: the product of the two token amounts stays the same. A trade changes the ratio, which changes the price.",
          "This means large trades move the price more, which is why deep pools matter for anyone trading size.",
        ],
      },
      {
        heading: "What providers earn",
        list: [
          "A share of the trading fees proportional to their contribution.",
          "Sometimes additional token rewards from the protocol.",
          "Exposure to impermanent loss if prices diverge.",
        ],
      },
      {
        quote: "A pool is a market that runs on maths, not on quotes.",
      },
    ]),
    cover_image_url: IMG.defi,
    cover_image_alt: "What is a liquidity pool and how does it work?",
    category_id: C.learn,
    author_id: A.jonah,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-17T21:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 4,
    seo_title: "What is a liquidity pool and how does it work?",
    seo_description:
      "Liquidity pools are the engine behind decentralised exchanges. Here is how they price trades and reward providers.",
    coin_tags: ['ETH', 'LINK', 'XRP'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-17T21:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444472",
    title: "How to evaluate a crypto project before you invest",
    slug: "how-to-evaluate-a-crypto-project-before-you-invest",
    summary:
      "A simple framework for assessing a project beyond the hype. Focus on the team, the product and the token.",
    body_html: body([
      {
        paragraphs: [
          "Evaluating a crypto project means looking past the marketing to the underlying reality. A simple framework covers most of what matters: the team, the product and the token.",
          "No framework eliminates risk, but it helps you avoid the most obvious mistakes.",
        ],
      },
      {
        heading: "The team",
        paragraphs: [
          "Who is building it? Are they public and accountable? Do they have relevant experience? Anonymous teams are not automatically bad, but they raise the burden of proof.",
          "Check whether the team has delivered before and whether they are still engaged.",
        ],
      },
      {
        heading: "The product and the token",
        list: [
          "Does the product solve a real problem that people pay for?",
          "Is the token necessary, or could the product work without it?",
          "How is the token distributed, and who holds most of it?",
          "What are the unlock schedules and inflation rates?",
        ],
      },
      {
        quote: "A token is not a company. Buying one is not buying the other.",
      },
    ]),
    cover_image_url: IMG.learn,
    cover_image_alt: "How to evaluate a crypto project before you invest",
    category_id: C.learn,
    author_id: A.jonah,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-17T18:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 5,
    seo_title: "How to evaluate a crypto project before you invest",
    seo_description:
      "A simple framework for assessing a project beyond the hype. Focus on the team, the product and the token.",
    coin_tags: ['BTC', 'ETH', 'SOL'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-17T18:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444473",
    title: "What is proof of stake and how does it differ from proof of work?",
    slug: "what-is-proof-of-stake-and-how-does-it-differ-from-proof-of-work",
    summary:
      "Proof of stake and proof of work are two ways networks agree on the truth. Here is how they compare.",
    body_html: body([
      {
        paragraphs: [
          "Proof of work and proof of stake are two ways a blockchain network agrees on which transactions are valid. Both solve the same problem: how to reach consensus without a central authority.",
          "They differ in what participants spend to earn the right to validate.",
        ],
      },
      {
        heading: "Proof of work",
        paragraphs: [
          "Miners spend computing power to solve a puzzle. The winner adds the next block and earns a reward. The cost of attacking the network is the cost of the hardware and energy.",
          "Bitcoin uses proof of work. It is energy-intensive but has a long track record.",
        ],
      },
      {
        heading: "Proof of stake",
        paragraphs: [
          "Validators lock up coins as collateral. They are chosen to propose blocks based on their stake, and they lose coins if they misbehave. It uses far less energy.",
          "Ethereum and many others use proof of stake. The trade-off is a different set of risks around concentration and governance.",
        ],
      },
      {
        quote: "Consensus is a cost. The question is what you pay it in.",
      },
    ]),
    cover_image_url: IMG.network,
    cover_image_alt: "What is proof of stake and how does it differ from proof of work?",
    category_id: C.learn,
    author_id: A.jonah,
    status: "published",
    featured: false,
    sponsored: false,
    sponsor_name: "",
    published_at: "2026-12-17T15:00:00.000Z",
    scheduled_for: null,
    reading_minutes: 5,
    seo_title: "What is proof of stake and how does it differ from proof of work?",
    seo_description:
      "Proof of stake and proof of work are two ways networks agree on the truth. Here is how they compare.",
    coin_tags: ['ETH', 'ADA', 'SOL'],
    created_at: "2026-12-23T12:00:00.000Z",
    updated_at: "2026-12-17T15:00:00.000Z",
  },
];
