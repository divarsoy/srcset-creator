const fs = require('fs');
const SrcsetCreator = require('../src/index');

async function testSelfClosingTags() {
  console.log('Testing self-closing tags preservation...\n');
  
  // Create a test HTML with self-closing tags
  const testHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="style.css">
    <title>Test</title>
</head>
<body>
    <img src="test.jpg" alt="Test">
    <br>
    <hr>
    <input type="text" name="test">
</body>
</html>`;

  // Write test file
  fs.writeFileSync('test/self-closing-test.html', testHtml);
  
  console.log('Original HTML:');
  console.log('='.repeat(50));
  console.log(testHtml);
  console.log('='.repeat(50));
  
  // Process with srcset creator
  const creator = new SrcsetCreator({
    sizes: [400, 800],
    quality: 80,
    format: 'webp',
    preserveOriginal: true,
    dryRun: true
  });
  
  try {
    await creator.processHtmlFile('test/self-closing-test.html');
    
    // Get the processed HTML by simulating the processing
    const cheerio = require('cheerio');
    const $ = cheerio.load(testHtml, {
      withDomLvl1: true,
      normalizeWhitespace: false,
      xmlMode: false,
      decodeEntities: false,
      selfClosingTags: true
    });
    
    let modifiedHtml = $.html();
    modifiedHtml = creator.preserveHtmlFormatting(testHtml, modifiedHtml);
    
    console.log('\nProcessed HTML:');
    console.log('='.repeat(50));
    console.log(modifiedHtml);
    console.log('='.repeat(50));
    
    // Check for self-closing tags
    const selfClosingTags = ['meta', 'link', 'img', 'br', 'hr', 'input'];
    let allGood = true;
    
    console.log('\nSelf-closing tags check:');
    for (const tag of selfClosingTags) {
      const regex = new RegExp(`<${tag}[^>]*>`, 'g');
      const matches = modifiedHtml.match(regex);
      if (matches) {
        for (const match of matches) {
          if (match.endsWith('/>')) {
            console.log(`✓ ${tag}: ${match}`);
          } else {
            console.log(`✗ ${tag}: ${match} (missing /)`);
            allGood = false;
          }
        }
      }
    }
    
    if (allGood) {
      console.log('\n✅ All self-closing tags properly formatted!');
    } else {
      console.log('\n❌ Some self-closing tags are missing forward slashes!');
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    // Clean up
    if (fs.existsSync('test/self-closing-test.html')) {
      fs.unlinkSync('test/self-closing-test.html');
    }
  }
}

testSelfClosingTags();
