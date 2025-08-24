const fs = require('fs');
const SrcsetCreator = require('../src/index');

async function testFormatting() {
  console.log('Testing HTML formatting preservation...\n');
  
  // Read original HTML
  const originalHtml = fs.readFileSync('test/sample.html', 'utf8');
  console.log('Original HTML first few lines:');
  console.log('='.repeat(50));
  console.log(originalHtml.split('\n').slice(0, 10).join('\n'));
  console.log('='.repeat(50));
  
  // Process with srcset creator
  const creator = new SrcsetCreator({
    sizes: [400, 800, 1200],
    quality: 80,
    format: 'webp',
    preserveOriginal: true,
    dryRun: true // Don't actually create files
  });
  
  try {
    const result = await creator.processHtmlFile('test/sample.html');
    
    // Get the processed HTML by simulating the processing
    const cheerio = require('cheerio');
    const $ = cheerio.load(originalHtml, {
      withDomLvl1: true,
      normalizeWhitespace: false,
      xmlMode: false,
      decodeEntities: false
    });
    
    let modifiedHtml = $.html();
    modifiedHtml = creator.preserveHtmlFormatting(originalHtml, modifiedHtml);
    
    console.log('\nProcessed HTML first few lines:');
    console.log('='.repeat(50));
    console.log(modifiedHtml.split('\n').slice(0, 10).join('\n'));
    console.log('='.repeat(50));
    
    // Check specific formatting issues
    const originalLines = originalHtml.split('\n');
    const modifiedLines = modifiedHtml.split('\n');
    
    console.log('\nFormatting comparison:');
    console.log('Original line 1:', JSON.stringify(originalLines[0]));
    console.log('Modified line 1:', JSON.stringify(modifiedLines[0]));
    console.log('Original line 2:', JSON.stringify(originalLines[1]));
    console.log('Modified line 2:', JSON.stringify(modifiedLines[1]));
    console.log('Original line 3:', JSON.stringify(originalLines[2]));
    console.log('Modified line 3:', JSON.stringify(modifiedLines[2]));
    
    // Check if carriage return after <html lang="en"> is preserved
    const htmlTagMatch = originalHtml.match(/<html lang="en">(\r?\n)/);
    const modifiedHtmlTagMatch = modifiedHtml.match(/<html lang="en">(\r?\n)/);
    
    console.log('\nHTML tag formatting check:');
    console.log('Original has newline after <html lang="en">:', !!htmlTagMatch);
    console.log('Modified has newline after <html lang="en">:', !!modifiedHtmlTagMatch);
    
    if (htmlTagMatch && modifiedHtmlTagMatch) {
      console.log('✓ Newline after <html lang="en"> preserved');
    } else if (htmlTagMatch && !modifiedHtmlTagMatch) {
      console.log('✗ Newline after <html lang="en"> was removed');
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testFormatting();
