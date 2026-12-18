import { DecisionTemplate } from '../types/decision';

export const DECISION_TEMPLATES: DecisionTemplate[] = [
  {
    id: 'career-startup-vs-enterprise',
    title: 'Accept Early-Stage Startup Senior Offer or Stay at Established Enterprise?',
    category: 'Career & Wealth',
    options: [
      'Accept Senior Role at Series A Startup ($145k + 0.4% Equity)',
      'Stay at Tier-1 Enterprise Tech ($130k base + 15% Bonus + Stock Vesting)',
    ],
    context: 'Mid-30s engineer with 2 young kids. Savings cushion is about 9 months. Craving high autonomy and leadership scope, but wary of 65-hour startup grinds and runway burnout.',
    userPriorities: 'Long-term equity upside vs predictable family time and mental peace of mind.',
  },
  {
    id: 'housing-buy-vs-rent',
    title: 'Buy Starter Home in Outer Suburbs vs Continue Renting Downtown?',
    category: 'Real Estate & Living',
    options: [
      'Purchase 3-Bed Suburban House ($490k with 15% Down at 6.4% Interest)',
      'Renew Downtown Apartment Lease ($2,400/mo) and Invest Surplus in Index Funds',
    ],
    context: 'Current interest rates are elevated. Suburb house gives yard and stability, but adds 45-minute daily commute each way and property tax/maintenance surprises.',
    userPriorities: 'Building long-term home equity vs commute convenience and liquid investment agility.',
  },
  {
    id: 'business-saas-vs-consulting',
    title: 'Bootstrap B2B SaaS Product Full-Time vs Scale High-Paying Client Consulting?',
    category: 'Business & Entrepreneurship',
    options: [
      'Go All-In on Self-Funded B2B SaaS (12 months runway, zero initial MRR)',
      'Retain 3 High-Paying Retainer Clients ($18k/month) and Build SaaS as Side-Project',
    ],
    context: 'Solo founder with technical and domain knowledge. Side-project pace has been sluggish due to client deadlines, but cutting clients creates immediate financial pressure.',
    userPriorities: 'Speed of market execution and asset value vs cash-flow security.',
  },
  {
    id: 'relocation-austin-vs-seattle',
    title: 'Relocate to Sunbelt Hub (Austin) vs Stay in Pacific Northwest (Seattle)?',
    category: 'Lifestyle & Relocation',
    options: [
      'Move to Austin, TX (No state income tax, warmer climate, emerging tech network)',
      'Stay in Seattle, WA (Established friend group, outdoor nature, cooler climate)',
    ],
    context: 'Remote worker with salary parity. Longing for warmer winters and lower cost of living, but deeply values 10-year friendships and summer mountain hiking.',
    userPriorities: 'Community depth and climate preference vs fresh social chapter and lower tax burden.',
  },
  {
    id: 'education-masters-vs-portfolio',
    title: 'Enroll in Full-Time Master’s Degree vs Self-Taught Project Portfolio Transition?',
    category: 'Education & Growth',
    options: [
      'Enroll in 18-Month Elite University Program ($65k Tuition, Strong Alumni Network)',
      'Self-Taught 9-Month Immersion with Open-Source Contributions & Cold Outreach',
    ],
    context: 'Non-traditional background aiming to break into AI / Data Engineering. Wants credible credential for strict HR filters, but dreads student debt and lost wages.',
    userPriorities: 'Alumni prestige & structured curriculum vs capital conservation and direct building proof.',
  },
];
