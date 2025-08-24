#!/usr/bin/env node

const { Command } = require('commander');
const chalk = require('chalk');
const path = require('path');
const fs = require('fs-extra');
const SrcsetCreator = require('./index.js');

const program = new Command();

program
  .name('srcset-creator')
  .description('Generate responsive image srcsets from HTML files')
  .version('1.0.0');

program
  .argument('<html-file>', 'HTML file to process')
  .option('-o, --output <dir>', 'Output directory for processed files', './output')
  .option('-s, --sizes <sizes>', 'Comma-separated list of image widths', '320,640,768,1024,1200,1920')
  .option('-q, --quality <quality>', 'JPEG quality (1-100)', '80')
  .option('-f, --format <format>', 'Output format (webp,jpeg,png)', 'webp')
  .option('--dry-run', 'Show what would be done without making changes', false)
  .option('--preserve-original', 'Keep original images alongside resized versions', true)
  .option('--update-original', 'Update the original HTML file instead of creating a copy', false)
  .action(async (htmlFile, options) => {
    try {
      console.log(chalk.blue('🖼️  Srcset Creator'));
      console.log(chalk.gray('================'));
      
      // Validate input file
      if (!await fs.pathExists(htmlFile)) {
        console.error(chalk.red(`Error: HTML file "${htmlFile}" not found`));
        process.exit(1);
      }

      // Parse sizes
      const sizes = options.sizes.split(',').map(s => parseInt(s.trim())).filter(s => !isNaN(s));
      if (sizes.length === 0) {
        console.error(chalk.red('Error: No valid sizes provided'));
        process.exit(1);
      }

      // Create srcset creator instance
      const creator = new SrcsetCreator({
        outputDir: options.output,
        sizes: sizes,
        quality: parseInt(options.quality),
        format: options.format,
        dryRun: options.dryRun,
        preserveOriginal: options.preserveOriginal,
        updateOriginal: options.updateOriginal
      });

      console.log(chalk.yellow(`Processing: ${htmlFile}`));
      console.log(chalk.gray(`Output directory: ${options.output}`));
      console.log(chalk.gray(`Sizes: ${sizes.join(', ')}px`));
      console.log(chalk.gray(`Quality: ${options.quality}%`));
      console.log(chalk.gray(`Format: ${options.format}`));
      console.log('');

      // Process the HTML file
      const result = await creator.processHtmlFile(htmlFile);
      
      console.log(chalk.green('✅ Processing complete!'));
      console.log(chalk.gray(`Images processed: ${result.imagesProcessed}`));
      console.log(chalk.gray(`Files created: ${result.filesCreated}`));
      
      if (result.errors.length > 0) {
        console.log(chalk.yellow('\n⚠️  Warnings:'));
        result.errors.forEach(error => {
          console.log(chalk.yellow(`  • ${error}`));
        });
      }

    } catch (error) {
      console.error(chalk.red(`Error: ${error.message}`));
      if (process.env.DEBUG) {
        console.error(error.stack);
      }
      process.exit(1);
    }
  });

program.parse();
