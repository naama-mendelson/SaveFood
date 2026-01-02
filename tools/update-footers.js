// Script to update all footers in HTML files
import { readFileSync, writeFileSync, readdirSync } from 'fs';
import { join } from 'path';

const publicDir = join(process.cwd(), 'public');
const footerTemplate = readFileSync(join(publicDir, 'footer.html'), 'utf-8');

const oldFooterPattern = /<footer class="site-footer"[\s\S]*?<\/footer>/;

const filesToUpdate = [
  'blog.html',
  'contact.html',
  'donate.html',
  'personal.html',
  'privacy.html',
  'product.html'
];

filesToUpdate.forEach(filename => {
  const filepath = join(publicDir, filename);
  try {
    let content = readFileSync(filepath, 'utf-8');
    
    if (oldFooterPattern.test(content)) {
      content = content.replace(oldFooterPattern, footerTemplate);
      writeFileSync(filepath, content, 'utf-8');
      console.log(`✅ Updated ${filename}`);
    } else {
      console.log(`⚠️  No footer found in ${filename}`);
    }
  } catch (err) {
    console.log(`❌ Error updating ${filename}:`, err.message);
  }
});

console.log('\n✨ Footer update complete!');
