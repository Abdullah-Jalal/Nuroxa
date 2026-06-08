// get_links.js
const http = require('http');

http.get('http://localhost:3000', (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    // Let's find all links matching the navbar structure
    const regex = /<a[^>]*href=["']([^"']*)["'][^>]*>([\s\S]*?)<\/a>/g;
    let match;
    console.log("--- FOUND LINKS ---");
    while ((match = regex.exec(data)) !== null) {
      const href = match[1];
      const text = match[2].replace(/<[^>]*>/g, '').trim();
      if (href.includes('#') || href.includes('cart') || href.includes('track') || href === '/') {
        console.log(`Text: "${text}" | Href: "${href}"`);
      }
    }
  });
}).on('error', (err) => {
  console.error("Error: " + err.message);
});
