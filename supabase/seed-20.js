const https = require('https');
const fs = require('fs');

const envFile = fs.readFileSync('.env.local', 'utf8');
const envMatches = envFile.match(/^SUPABASE_ACCESS_TOKEN=(.+)$/m);
if (envMatches) {
  process.env.SUPABASE_ACCESS_TOKEN = envMatches[1];
}

const projectId = 'anugeeeodtxqfzwjwqtb';

const sql = `
-- Add columns if they don't exist
ALTER TABLE public.properties ADD COLUMN IF NOT EXISTS price_numeric integer;
ALTER TABLE public.properties ADD COLUMN IF NOT EXISTS property_style text;

-- Update existing properties to have a numeric price (strip $ and commas)
UPDATE public.properties
SET price_numeric = CAST(REGEXP_REPLACE(price, '[^0-9]', '', 'g') AS integer)
WHERE price_numeric IS NULL AND price ~ '[0-9]';

-- Default style for existing properties
UPDATE public.properties
SET property_style = 'House'
WHERE property_style IS NULL;

-- Create some realistic property data
INSERT INTO public.properties (title, location, price, price_numeric, price_per_month, beds, baths, size_sq_m, image_url, image_alt, type, property_style, tags, is_featured)
VALUES 
('Sunset View Villa', 'Malibu, CA', '$8,500,000', 8500000, false, 5, 6, 800, 'https://images.unsplash.com/photo-1613490908578-75c4d081f265?auto=format&fit=crop&q=80&w=1000', 'Modern villa with ocean view', 'Sale', 'Villa', '{"Pool", "Gym", "Air Conditioning"}', false),
('Downtown Skyline Loft', 'San Francisco, CA', '$4,200', 4200, true, 2, 2, 120, 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&q=80&w=1000', 'Industrial loft with city views', 'Rent', 'Apartment', '{"Gym", "High-speed Wifi", "Air Conditioning"}', false),
('Lakeside Cabin Retreat', 'Lake Tahoe, NV', '$1,200,000', 1200000, false, 3, 2, 180, 'https://images.unsplash.com/photo-1542718610-a1d656d1884c?auto=format&fit=crop&q=80&w=1000', 'Cozy cabin near the lake', 'Sale', 'House', '{"Patio / Terrace", "Parking"}', false),
('Penthouse at the Park', 'New York, NY', '$12,000,000', 12000000, false, 4, 4.5, 400, 'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&q=80&w=1000', 'Luxury penthouse overlooking Central Park', 'Sale', 'Penthouse', '{"Gym", "Pool", "Air Conditioning", "Parking"}', true),
('Historic Townhouse', 'Boston, MA', '$2,500,000', 2500000, false, 4, 3, 250, 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=1000', 'Brick townhouse in historic district', 'Sale', 'Townhouse', '{"Patio / Terrace", "Air Conditioning"}', false),
('Modern Beachfront Condo', 'Miami, FL', '$3,500', 3500, true, 2, 2, 110, 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1000', 'Condo with direct beach access', 'Rent', 'Condo', '{"Pool", "Gym", "High-speed Wifi", "Air Conditioning"}', false),
('Desert Oasis Estate', 'Scottsdale, AZ', '$4,800,000', 4800000, false, 6, 7, 750, 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1000', 'Large estate with desert landscaping', 'Sale', 'House', '{"Pool", "Parking", "Air Conditioning", "Patio / Terrace"}', false),
('Urban Minimalist Studio', 'Seattle, WA', '$2,100', 2100, true, 1, 1, 60, 'https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?auto=format&fit=crop&q=80&w=1000', 'Modern studio apartment', 'Rent', 'Apartment', '{"High-speed Wifi", "Gym"}', false),
('Mountain View Chalet', 'Aspen, CO', '$9,500,000', 9500000, false, 5, 5, 600, 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&q=80&w=1000', 'Luxury ski chalet', 'Sale', 'House', '{"Patio / Terrace", "Parking", "High-speed Wifi"}', false),
('Chic Parisian Flat', 'Paris, France', '$3,200,000', 3200000, false, 2, 2, 130, 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&q=80&w=1000', 'Elegant flat with balcony', 'Sale', 'Apartment', '{"Patio / Terrace", "Air Conditioning"}', false),
('Riverside Manor', 'London, UK', '$15,000,000', 15000000, false, 7, 8, 1200, 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=80&w=1000', 'Stately manor on the river', 'Sale', 'House', '{"Pool", "Gym", "Parking", "Patio / Terrace"}', true),
('Suburban Family Home', 'Austin, TX', '$850,000', 850000, false, 4, 3, 280, 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&q=80&w=1000', 'Spacious home with backyard', 'Sale', 'House', '{"Parking", "Air Conditioning", "Patio / Terrace"}', false),
('Tropical Retreat', 'Bali, Indonesia', '$1,500,000', 1500000, false, 3, 3, 220, 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=1000', 'Villa with private pool', 'Sale', 'Villa', '{"Pool", "High-speed Wifi", "Air Conditioning"}', false),
('High-Rise Executive Suite', 'Tokyo, Japan', '$5,800', 5800, true, 2, 2, 100, 'https://images.unsplash.com/photo-1502672260266-1c1e52d1590c?auto=format&fit=crop&q=80&w=1000', 'Modern suite with panoramic views', 'Rent', 'Apartment', '{"Gym", "Air Conditioning", "High-speed Wifi"}', false),
('Classic Coastal Cottage', 'Cape Cod, MA', '$1,800,000', 1800000, false, 3, 2, 160, 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1000', 'Charming cottage near the sea', 'Sale', 'House', '{"Patio / Terrace", "Parking"}', false),
('Ultra-Modern Glass House', 'Portland, OR', '$4,100,000', 4100000, false, 4, 4, 450, 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=1000', 'Architectural masterpiece in the woods', 'Sale', 'House', '{"Parking", "Air Conditioning", "Patio / Terrace"}', false),
('Luxury Condo with Marina View', 'Dubai, UAE', '$6,500,000', 6500000, false, 3, 4, 250, 'https://images.unsplash.com/photo-1613490908578-75c4d081f265?auto=format&fit=crop&q=80&w=1000', 'Spacious condo in Dubai Marina', 'Sale', 'Condo', '{"Pool", "Gym", "Air Conditioning", "Parking"}', false),
('Cozy Studio Loft', 'Berlin, Germany', '$1,200', 1200, true, 1, 1, 55, 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&q=80&w=1000', 'Trendy loft in Kreuzberg', 'Rent', 'Apartment', '{"High-speed Wifi"}', false),
('Sprawling Country Estate', 'Nashville, TN', '$5,200,000', 5200000, false, 6, 5, 850, 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1000', 'Southern estate with acres of land', 'Sale', 'House', '{"Pool", "Parking", "Patio / Terrace", "Air Conditioning"}', false),
('Oceanfront Villa', 'Phuket, Thailand', '$3,900,000', 3900000, false, 4, 4, 380, 'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&q=80&w=1000', 'Luxurious villa right on the beach', 'Sale', 'Villa', '{"Pool", "Gym", "High-speed Wifi", "Air Conditioning"}', true);

-- Add placeholder images for the new properties
INSERT INTO public.property_images (property_id, image_url, image_alt, sort_order)
SELECT id, 'https://picsum.photos/seed/' || id || '1/800/600', 'Placeholder image 1', 1
FROM public.properties
WHERE NOT EXISTS (
  SELECT 1 FROM public.property_images WHERE property_images.property_id = properties.id
);

INSERT INTO public.property_images (property_id, image_url, image_alt, sort_order)
SELECT id, 'https://picsum.photos/seed/' || id || '2/800/600', 'Placeholder image 2', 2
FROM public.properties
WHERE NOT EXISTS (
  SELECT 1 FROM public.property_images WHERE property_images.property_id = properties.id AND sort_order = 2
);

UPDATE public.properties 
SET slug = lower(regexp_replace(title, '[^a-zA-Z0-9]+', '-', 'g')) 
WHERE slug IS NULL;
`;

const token = process.env.SUPABASE_ACCESS_TOKEN;
if (!token) {
  console.error('ERROR: SUPABASE_ACCESS_TOKEN env var not set');
  process.exit(1);
}

const data = JSON.stringify({ query: sql });

const options = {
  hostname: 'api.supabase.com',
  path: `/v1/projects/${projectId}/database/query`,
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
    'Content-Length': Buffer.byteLength(data),
  },
};

const req = https.request(options, (res) => {
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => {
    console.log('Status:', res.statusCode);
    if (res.statusCode >= 400) {
       console.error('Error Response:', body);
    } else {
       console.log('Success:', body);
    }
  });
});

req.on('error', (e) => console.error('Error:', e));
req.write(data);
req.end();
