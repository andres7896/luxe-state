// Script to add 3 placeholder images to every property
const https = require('https');

const projectId = 'anugeeeodtxqfzwjwqtb';

const sql = `
INSERT INTO public.property_images (property_id, image_url, image_alt, sort_order)
SELECT id, 'https://picsum.photos/seed/' || id || '1/800/600', 'Placeholder image 1', 1
FROM public.properties;

INSERT INTO public.property_images (property_id, image_url, image_alt, sort_order)
SELECT id, 'https://picsum.photos/seed/' || id || '2/800/600', 'Placeholder image 2', 2
FROM public.properties;

INSERT INTO public.property_images (property_id, image_url, image_alt, sort_order)
SELECT id, 'https://picsum.photos/seed/' || id || '3/800/600', 'Placeholder image 3', 3
FROM public.properties;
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
    console.log('Response:', body);
  });
});

req.on('error', (e) => console.error('Error:', e));
req.write(data);
req.end();
