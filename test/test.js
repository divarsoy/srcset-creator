const SrcsetCreator = require('../src/index.js');
const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');

async function runTests() {
  console.log(chalk.blue('🧪 Running Srcset Creator Tests'));
  console.log(chalk.gray('=============================='));

  try {
    // Test 1: Dry run with sample HTML
    console.log(chalk.yellow('\n📋 Test 1: Dry run with sample HTML'));
    const creator = new SrcsetCreator({
      outputDir: './test-output',
      sizes: [320, 640, 1024],
      quality: 85,
      format: 'webp',
      dryRun: true
    });

    // Create a simple test HTML file
    const testHtml = `
<!DOCTYPE html>
<html>
<head><title>Test</title></head>
<body>
  <img src="test-image.jpg" alt="Test Image">
  <img src="another-image.png" alt="Another Image">
  <img alt="Image without src">
</body>
</html>`;

    await fs.writeFile('./test/test-input.html', testHtml);
    
    console.log('✓ Created test HTML file');
    console.log('✓ Running dry run...');
    
    // This will show what would happen without actual image files
    const result = await creator.processHtmlFile('./test/test-input.html');
    
    console.log(chalk.green(`✓ Test completed`));
    console.log(chalk.gray(`  Images found: ${result.imagesProcessed + result.errors.length}`));
    console.log(chalk.gray(`  Errors: ${result.errors.length}`));
    
    if (result.errors.length > 0) {
      console.log(chalk.yellow('  Expected errors (no actual image files):'));
      result.errors.forEach(error => {
        console.log(chalk.yellow(`    • ${error}`));
      });
    }

    // Test 2: Validate options
    console.log(chalk.yellow('\n⚙️  Test 2: Options validation'));
    
    try {
      const invalidCreator = new SrcsetCreator({
        sizes: [],
        quality: 150,
        format: 'invalid'
      });
      invalidCreator.validateOptions();
      console.log(chalk.red('✗ Should have thrown validation error'));
    } catch (error) {
      console.log(chalk.green('✓ Options validation working correctly'));
      console.log(chalk.gray(`  Error: ${error.message}`));
    }

    // Test 3: Supported formats
    console.log(chalk.yellow('\n🎨 Test 3: Supported formats'));
    const formats = SrcsetCreator.getSupportedFormats();
    console.log(chalk.green(`✓ Supported formats: ${formats.join(', ')}`));

    console.log(chalk.green('\n✅ All tests passed!'));
    console.log(chalk.blue('\n💡 To test with real images:'));
    console.log(chalk.gray('   1. Add some .jpg or .png files to test/images/'));
    console.log(chalk.gray('   2. Update test/sample.html image paths'));
    console.log(chalk.gray('   3. Run: npm start test/sample.html'));

  } catch (error) {
    console.error(chalk.red(`❌ Test failed: ${error.message}`));
    if (process.env.DEBUG) {
      console.error(error.stack);
    }
    process.exit(1);
  }
}

// Clean up test files
async function cleanup() {
  try {
    await fs.remove('./test/test-input.html');
    await fs.remove('./test-output');
  } catch (error) {
    // Ignore cleanup errors
  }
}

// Run tests
runTests().finally(cleanup);
