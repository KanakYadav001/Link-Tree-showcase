// Creates the baseline documents new signups depend on: a default free Theme
// (Profile.appliedTheme is required) and a free Plan (every User gets a
// Subscription from signup, even on free — see models/Subscription.js).
// Run once per environment: `npm run seed` from backend/.
const { connectDb } = require('../config/db');
const { Theme, Plan } = require('../models');

async function seed() {
  await connectDb();

  const theme = await Theme.findOneAndUpdate(
    { slug: 'minimal-default' },
    {
      $setOnInsert: {
        name: 'Minimal Default',
        slug: 'minimal-default',
        category: 'global',
        subCategory: 'Minimal',
        tier: 'free',
        status: 'published',
        settings: {
          background: { type: 'solid', color: '#ffffff' },
          typography: { fontFamily: "'Inter', sans-serif", headingFontFamily: "'Inter', sans-serif", textColor: '#111111' },
          buttonStyle: { shape: 'rounded', backgroundColor: '#111111', textColor: '#ffffff', border: 'none' },
          layout: { maxWidth: 640, spacing: 'comfortable' },
          animations: { pageEnter: 'fade', buttonHover: 'scale', speedMs: 200 },
        },
      },
    },
    { upsert: true, new: true }
  );

  const plan = await Plan.findOneAndUpdate(
    { code: 'free' },
    {
      $setOnInsert: {
        name: 'Free',
        code: 'free',
        tier: 'free',
        billingOptions: [{ cycle: 'monthly', price: 0, currency: 'INR' }],
        features: { customDomain: false, removeBranding: false, maxLinks: 10 },
        region: 'global',
      },
    },
    { upsert: true, new: true }
  );

  console.log('[seed] default theme:', theme.slug);
  console.log('[seed] default plan:', plan.code);
  process.exit(0);
}

seed().catch((err) => {
  console.error('[seed] failed:', err);
  process.exit(1);
});
