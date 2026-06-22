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
  console.error('Missing SUPABASE_URL or SUPABASE_ANON_KEY in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const EXTERIOR_IMAGES = [
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1600607686527-6fb886090705?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1600566752355-324864c267b2?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1512915922686-57c11dde9c6b?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1600585152220-90363fe7e115?auto=format&fit=crop&q=80&w=1000'
];

const INTERIOR_IMAGES = [
  'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1600566753190-173ac2233f47?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1502672260266-1c1de2d9d0cb?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&q=80&w=1000'
];

function getRandomImage(array) {
  return array[Math.floor(Math.random() * array.length)];
}

async function fixImages() {
  console.log('Fetching properties...');
  const { data: properties, error } = await supabase.from('properties').select('id, image_url, title');
  
  if (error) {
    console.error('Error fetching properties:', error);
    return;
  }

  console.log(`Found ${properties.length} properties. Checking image URLs...`);

  let propsUpdated = 0;
  for (const prop of properties) {
    // If it's a googleusercontent URL or something suspicious, replace it
    if (prop.image_url.includes('googleusercontent') || prop.image_url.includes('aida-public') || !prop.image_url.includes('unsplash')) {
      const newUrl = getRandomImage(EXTERIOR_IMAGES);
      const { error: updateError } = await supabase
        .from('properties')
        .update({ image_url: newUrl })
        .eq('id', prop.id);
        
      if (updateError) {
        console.error(`Failed to update property ${prop.title}:`, updateError);
      } else {
        console.log(`Updated property: ${prop.title}`);
        propsUpdated++;
      }
    }
  }

  console.log(`\nFetching property images...`);
  const { data: images, error: imgError } = await supabase.from('property_images').select('id, image_url, sort_order');
  
  if (imgError) {
    console.error('Error fetching property images:', imgError);
    return;
  }

  console.log(`Found ${images.length} gallery images. Checking URLs...`);
  
  let imgsUpdated = 0;
  for (const img of images) {
    if (img.image_url.includes('googleusercontent') || img.image_url.includes('aida-public') || !img.image_url.includes('unsplash')) {
      // Use interior images for gallery mostly, except maybe first one
      const newUrl = img.sort_order === 0 ? getRandomImage(EXTERIOR_IMAGES) : getRandomImage(INTERIOR_IMAGES);
      
      const { error: updateError } = await supabase
        .from('property_images')
        .update({ image_url: newUrl })
        .eq('id', img.id);
        
      if (updateError) {
        console.error(`Failed to update gallery image ${img.id}:`, updateError);
      } else {
        imgsUpdated++;
      }
    }
  }

  console.log(`\nFinished! Updated ${propsUpdated} properties and ${imgsUpdated} gallery images.`);
}

fixImages();
