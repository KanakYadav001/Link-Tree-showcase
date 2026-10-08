// Seeds baseline plans and rich themes across India and Global categories.
// Run: `npm run seed` from backend/.
const { connectDb } = require('../config/db');
const { Theme, Plan } = require('../models');

const SEED_THEMES = [
  {
    name: 'Minimal Default',
    slug: 'minimal-default',
    category: 'global',
    subCategory: 'Minimal',
    tier: 'free',
    status: 'published',
    isFeatured: false,
    settings: {
      background: { type: 'solid', color: '#ffffff' },
      typography: { fontFamily: "'Inter', sans-serif", headingFontFamily: "'Inter', sans-serif", textColor: '#111111' },
      buttonStyle: { shape: 'rounded', backgroundColor: '#111111', textColor: '#ffffff', border: 'none' },
      accentColor: '#111111',
      layout: { maxWidth: 640, spacing: 'comfortable' },
      animations: { pageEnter: 'fade', buttonHover: 'scale', speedMs: 200 },
    },
  },
  {
    name: 'Monsoon Studio',
    slug: 'monsoon-studio',
    category: 'india',
    subCategory: 'Creator',
    tier: 'free',
    status: 'published',
    isFeatured: true,
    thumbnailUrl: 'https://images.unsplash.com/photo-1534088568595-a066f410bcda?auto=format&fit=crop&w=600&q=80',
    settings: {
      background: { type: 'gradient', color: '#e8f3f1', gradient: 'linear-gradient(145deg, #d9f0ed, #f6efe3)' },
      typography: { fontFamily: "'Inter', sans-serif", headingFontFamily: "'Playfair Display', serif", textColor: '#183c3b' },
      buttonStyle: { shape: 'rounded', backgroundColor: '#166b67', textColor: '#ffffff', border: 'none' },
      accentColor: '#166b67',
      layout: { maxWidth: 580, spacing: 'comfortable' },
      animations: { pageEnter: 'fade', buttonHover: 'lift', speedMs: 220 },
    },
  },
  {
    name: 'Jaipur Terracotta',
    slug: 'jaipur-terracotta',
    category: 'india',
    subCategory: 'Artisan',
    tier: 'free',
    status: 'published',
    isFeatured: true,
    thumbnailUrl: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=600&q=80',
    settings: {
      background: { type: 'gradient', color: '#fbf3e8', gradient: 'linear-gradient(145deg, #fdf6ee, #f7d6be)' },
      typography: { fontFamily: "'Inter', sans-serif", headingFontFamily: "'Playfair Display', serif", textColor: '#3d2419' },
      buttonStyle: { shape: 'pill', backgroundColor: '#bd6c3b', textColor: '#ffffff', border: 'none' },
      accentColor: '#bd6c3b',
      layout: { maxWidth: 600, spacing: 'spacious' },
      animations: { pageEnter: 'slide-up', buttonHover: 'scale', speedMs: 240 },
    },
  },
  {
    name: 'Varanasi Silk',
    slug: 'varanasi-silk',
    category: 'india',
    subCategory: 'Festive',
    tier: 'premium',
    status: 'published',
    isFeatured: true,
    thumbnailUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
    settings: {
      background: { type: 'gradient', color: '#1a0b2e', gradient: 'linear-gradient(140deg, #1f0b2e 0%, #2e1047 50%, #0c2b33 100%)' },
      typography: { fontFamily: "'Inter', sans-serif", headingFontFamily: "'Playfair Display', serif", textColor: '#fdf0d5' },
      buttonStyle: { shape: 'rounded', backgroundColor: '#00b4d8', textColor: '#0f172a', border: 'none' },
      accentColor: '#00b4d8',
      layout: { maxWidth: 580, spacing: 'comfortable' },
      animations: { pageEnter: 'fade', buttonHover: 'lift', speedMs: 220 },
    },
  },
  {
    name: 'Himalayan Mist',
    slug: 'himalayan-mist',
    category: 'india',
    subCategory: 'Nature',
    tier: 'free',
    status: 'published',
    isFeatured: false,
    thumbnailUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80',
    settings: {
      background: { type: 'gradient', color: '#f4f7f4', gradient: 'linear-gradient(150deg, #f4f7f4 0%, #e1ebe2 100%)' },
      typography: { fontFamily: "'Inter', sans-serif", headingFontFamily: "'Inter', sans-serif", textColor: '#193322' },
      buttonStyle: { shape: 'rounded', backgroundColor: '#20402c', textColor: '#ffffff', border: 'none' },
      accentColor: '#20402c',
      layout: { maxWidth: 560, spacing: 'comfortable' },
      animations: { pageEnter: 'fade', buttonHover: 'lift', speedMs: 200 },
    },
  },
  {
    name: 'Cyberpunk Neon',
    slug: 'cyberpunk-neon',
    category: 'global',
    subCategory: 'Tech',
    tier: 'free',
    status: 'published',
    isFeatured: true,
    thumbnailUrl: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=600&q=80',
    settings: {
      background: { type: 'gradient', color: '#090a0f', gradient: 'linear-gradient(135deg, #090a0f 0%, #150d2a 50%, #0d1b2a 100%)' },
      typography: { fontFamily: "'Inter', sans-serif", headingFontFamily: "'Inter', sans-serif", textColor: '#f8fafc' },
      buttonStyle: { shape: 'pill', backgroundColor: '#06b6d4', textColor: '#090a0f', border: 'none' },
      accentColor: '#06b6d4',
      layout: { maxWidth: 580, spacing: 'comfortable' },
      animations: { pageEnter: 'fade', buttonHover: 'lift', speedMs: 200 },
    },
  },
  {
    name: 'Obsidian & Gold',
    slug: 'obsidian-gold',
    category: 'global',
    subCategory: 'Luxury',
    tier: 'premium',
    status: 'published',
    isFeatured: true,
    thumbnailUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
    settings: {
      background: { type: 'gradient', color: '#0d0f12', gradient: 'linear-gradient(180deg, #0a0b0d 0%, #17191e 100%)' },
      typography: { fontFamily: "'Inter', sans-serif", headingFontFamily: "'Playfair Display', serif", textColor: '#f5eedc' },
      buttonStyle: { shape: 'rounded', backgroundColor: '#d4af37', textColor: '#111315', border: 'none' },
      accentColor: '#d4af37',
      layout: { maxWidth: 600, spacing: 'spacious' },
      animations: { pageEnter: 'fade', buttonHover: 'scale', speedMs: 240 },
    },
  },
  {
    name: 'Sunset Boulevard',
    slug: 'sunset-boulevard',
    category: 'global',
    subCategory: 'Lifestyle',
    tier: 'free',
    status: 'published',
    isFeatured: true,
    thumbnailUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80',
    settings: {
      background: { type: 'gradient', color: '#ff9a9e', gradient: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #a1c4fd 100%)' },
      typography: { fontFamily: "'Inter', sans-serif", headingFontFamily: "'Inter', sans-serif", textColor: '#2d1537' },
      buttonStyle: { shape: 'pill', backgroundColor: '#2d1537', textColor: '#ffffff', border: 'none' },
      accentColor: '#ff6b8b',
      layout: { maxWidth: 580, spacing: 'comfortable' },
      animations: { pageEnter: 'fade', buttonHover: 'lift', speedMs: 220 },
    },
  },
  {
    name: 'Matcha & Sage',
    slug: 'matcha-sage',
    category: 'global',
    subCategory: 'Wellness',
    tier: 'free',
    status: 'published',
    isFeatured: false,
    thumbnailUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=600&q=80',
    settings: {
      background: { type: 'gradient', color: '#0f241d', gradient: 'linear-gradient(160deg, #0f241d 0%, #1a382e 60%, #0c1a15 100%)' },
      typography: { fontFamily: "'Inter', sans-serif", headingFontFamily: "'Playfair Display', serif", textColor: '#e8f5e9' },
      buttonStyle: { shape: 'pill', backgroundColor: '#40916c', textColor: '#ffffff', border: 'none' },
      accentColor: '#52b788',
      layout: { maxWidth: 580, spacing: 'comfortable' },
      animations: { pageEnter: 'fade', buttonHover: 'lift', speedMs: 200 },
    },
  },
  {
    name: 'Aesthetic Lavender',
    slug: 'aesthetic-lavender',
    category: 'global',
    subCategory: 'Beauty',
    tier: 'free',
    status: 'published',
    isFeatured: true,
    thumbnailUrl: 'https://images.unsplash.com/photo-1528722828814-77b9b83aafb2?auto=format&fit=crop&w=600&q=80',
    settings: {
      background: { type: 'gradient', color: '#f3e8ff', gradient: 'linear-gradient(135deg, #f3e8ff 0%, #ede9fe 50%, #fce7f3 100%)' },
      typography: { fontFamily: "'Inter', sans-serif", headingFontFamily: "'Playfair Display', serif", textColor: '#3b185f' },
      buttonStyle: { shape: 'pill', backgroundColor: '#7c3aed', textColor: '#ffffff', border: 'none' },
      accentColor: '#7c3aed',
      layout: { maxWidth: 560, spacing: 'comfortable' },
      animations: { pageEnter: 'fade', buttonHover: 'lift', speedMs: 200 },
    },
  },
];

async function seed() {
  await connectDb();

  for (const themeData of SEED_THEMES) {
    await Theme.findOneAndUpdate(
      { slug: themeData.slug },
      { $set: themeData },
      { upsert: true, new: true }
    );
    console.log('[seed] theme seeded:', themeData.name);
  }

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
  console.log('[seed] default plan:', plan.code);

  process.exit(0);
}

seed().catch((err) => {
  console.error('[seed] failed:', err);
  process.exit(1);
});
