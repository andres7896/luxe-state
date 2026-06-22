// Seed translations for existing properties
// Run with: node supabase/seed-translations.js
// Requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local

const { createClient } = require('@supabase/supabase-js');
const { readFileSync } = require('fs');
const { resolve } = require('path');

// Load .env.local
const envPath = resolve(__dirname, '..', '.env.local');
const envContent = readFileSync(envPath, 'utf-8');
const env = {};
envContent.split('\n').forEach(line => {
  const [key, ...val] = line.split('=');
  if (key && val.length) env[key.trim()] = val.join('=').trim();
});

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Translations map: original title -> { en: {...}, de: {...} }
const translationsMap = {
  'The Glass Pavilion': {
    en: { title: 'The Glass Pavilion', location: 'Beverly Hills, California' },
    de: { title: 'Der Glaspavillon', location: 'Beverly Hills, Kalifornien' },
  },
  'Azure Heights Penthouse': {
    en: { title: 'Azure Heights Penthouse', location: 'Downtown, Vancouver' },
    de: { title: 'Azure Heights Penthouse', location: 'Innenstadt, Vancouver' },
  },
  'The Onyx Penthouse': {
    en: { title: 'The Onyx Penthouse', location: 'Dubai Marina, UAE' },
    de: { title: 'Das Onyx Penthouse', location: 'Dubai Marina, VAE' },
  },
  'Villa Paradiso': {
    en: { title: 'Villa Paradiso', location: 'Amalfi Coast, Italy' },
    de: { title: 'Villa Paradiso', location: 'Amalfiküste, Italien' },
  },
  'Modern Family Home': {
    en: { title: 'Modern Family Home', location: '123 Pine St, Seattle' },
    de: { title: 'Modernes Familienhaus', location: '123 Pine St, Seattle' },
  },
  'Urban Loft': {
    en: { title: 'Urban Loft', location: '456 Elm Ave, Portland' },
    de: { title: 'Städtisches Loft', location: '456 Elm Ave, Portland' },
  },
  'Highland Retreat': {
    en: { title: 'Highland Retreat', location: '789 Mountain Rd, Bend' },
    de: { title: 'Highland Rückzugsort', location: '789 Mountain Rd, Bend' },
  },
  'Sea View Penthouse': {
    en: { title: 'Sea View Penthouse', location: '321 Ocean Dr, Miami' },
    de: { title: 'Penthouse mit Meerblick', location: '321 Ocean Dr, Miami' },
  },
  'Central Studio': {
    en: { title: 'Central Studio', location: '555 Main St, Chicago' },
    de: { title: 'Zentrales Studio', location: '555 Main St, Chicago' },
  },
  'Garden Villa': {
    en: { title: 'Garden Villa', location: '999 Oak Ln, Austin' },
    de: { title: 'Gartenvilla', location: '999 Oak Ln, Austin' },
  },
  'Manhattan Skyline Suite': {
    en: { title: 'Manhattan Skyline Suite', location: 'New York, NY' },
    de: { title: 'Manhattan Skyline Suite', location: 'New York, NY' },
  },
  'Palais Royal Apartment': {
    en: { title: 'Palais Royal Apartment', location: 'Paris, France' },
    de: { title: 'Palais Royal Wohnung', location: 'Paris, Frankreich' },
  },
  'Oceanview Villa': {
    en: { title: 'Oceanview Villa', location: 'Phuket, Thailand' },
    de: { title: 'Villa mit Meerblick', location: 'Phuket, Thailand' },
  },
  'Tokyo Tower Penthouse': {
    en: { title: 'Tokyo Tower Penthouse', location: 'Tokyo, Japan' },
    de: { title: 'Tokyo Tower Penthouse', location: 'Tokio, Japan' },
  },
  'Silicon Valley Estate': {
    en: { title: 'Silicon Valley Estate', location: 'Palo Alto, CA' },
    de: { title: 'Silicon Valley Anwesen', location: 'Palo Alto, Kalifornien' },
  },
  'Alpine Chalet': {
    en: { title: 'Alpine Chalet', location: 'Zermatt, Switzerland' },
    de: { title: 'Alpenchalet', location: 'Zermatt, Schweiz' },
  },
  'Sydney Harbour Flat': {
    en: { title: 'Sydney Harbour Flat', location: 'Sydney, Australia' },
    de: { title: 'Sydney Harbour Wohnung', location: 'Sydney, Australien' },
  },
  'Tropical Modernist': {
    en: { title: 'Tropical Modernist', location: 'Bali, Indonesia' },
    de: { title: 'Tropischer Modernist', location: 'Bali, Indonesien' },
  },
};

// Also add Spanish translations for titles (currently the base)
const spanishTitles = {
  'The Glass Pavilion': { title: 'El Pabellón de Cristal', location: 'Beverly Hills, California' },
  'Azure Heights Penthouse': { title: 'Penthouse Azure Heights', location: 'Centro, Vancouver' },
  'The Onyx Penthouse': { title: 'El Penthouse Onyx', location: 'Dubai Marina, EAU' },
  'Villa Paradiso': { title: 'Villa Paradiso', location: 'Costa Amalfitana, Italia' },
  'Modern Family Home': { title: 'Casa Familiar Moderna', location: '123 Pine St, Seattle' },
  'Urban Loft': { title: 'Loft Urbano', location: '456 Elm Ave, Portland' },
  'Highland Retreat': { title: 'Retiro Highland', location: '789 Mountain Rd, Bend' },
  'Sea View Penthouse': { title: 'Penthouse Vista al Mar', location: '321 Ocean Dr, Miami' },
  'Central Studio': { title: 'Estudio Central', location: '555 Main St, Chicago' },
  'Garden Villa': { title: 'Villa con Jardín', location: '999 Oak Ln, Austin' },
  'Manhattan Skyline Suite': { title: 'Suite Manhattan Skyline', location: 'Nueva York, NY' },
  'Palais Royal Apartment': { title: 'Apartamento Palais Royal', location: 'París, Francia' },
  'Oceanview Villa': { title: 'Villa Vista al Océano', location: 'Phuket, Tailandia' },
  'Tokyo Tower Penthouse': { title: 'Penthouse Torre de Tokio', location: 'Tokio, Japón' },
  'Silicon Valley Estate': { title: 'Propiedad Silicon Valley', location: 'Palo Alto, California' },
  'Alpine Chalet': { title: 'Chalet Alpino', location: 'Zermatt, Suiza' },
  'Sydney Harbour Flat': { title: 'Piso Puerto de Sídney', location: 'Sídney, Australia' },
  'Tropical Modernist': { title: 'Modernista Tropical', location: 'Bali, Indonesia' },
};

async function seedTranslations() {
  console.log('Fetching all properties...');
  const { data: properties, error } = await supabase
    .from('properties')
    .select('id, title');

  if (error) {
    console.error('Error fetching properties:', error.message);
    process.exit(1);
  }

  console.log(`Found ${properties.length} properties. Updating translations...`);

  for (const prop of properties) {
    const enDe = translationsMap[prop.title];
    const es = spanishTitles[prop.title];

    if (!enDe) {
      console.log(`  Skipping "${prop.title}" (no translation mapping)`);
      continue;
    }

    const translations = {
      en: enDe.en,
      de: enDe.de,
    };

    // Update the base title/location to Spanish
    const updateData = {
      translations,
      ...(es ? { title: es.title, location: es.location } : {}),
    };

    const { error: updateError } = await supabase
      .from('properties')
      .update(updateData)
      .eq('id', prop.id);

    if (updateError) {
      console.error(`  Error updating "${prop.title}":`, updateError.message);
    } else {
      console.log(`  ✓ Updated "${prop.title}" → "${es?.title || prop.title}"`);
    }
  }

  console.log('\nDone! Translations seeded successfully.');
}

seedTranslations();
