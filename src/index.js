const fs = require('fs-extra');
const path = require('path');
const cheerio = require('cheerio');
const sharp = require('sharp');
const chalk = require('chalk');

class SrcsetCreator {
  constructor(options = {}) {
    this.options = {
      outputDir: options.outputDir || './output',
      sizes: options.sizes || [320, 640, 768, 1024, 1200, 1920],
      quality: options.quality || 80,
      format: options.format || 'webp',
      dryRun: options.dryRun || false,
      preserveOriginal: options.preserveOriginal !== false,
      updateOriginal: options.updateOriginal || false,
      ...options
    };
  }

  async processHtmlFile(htmlFilePath) {
    const htmlContent = await fs.readFile(htmlFilePath, 'utf8');
    const $ = cheerio.load(htmlContent, {
      withDomLvl1: true,
      normalizeWhitespace: false,
      xmlMode: false,
      decodeEntities: false
    });
    const htmlDir = path.dirname(htmlFilePath);
    
    const result = {
      imagesProcessed: 0,
      filesCreated: 0,
      errors: []
    };

    // Find all img tags
    const imgTags = $('img');
    console.log(chalk.blue(`Found ${imgTags.length} image tags`));

    for (let i = 0; i < imgTags.length; i++) {
      const img = $(imgTags[i]);
      const src = img.attr('src');
      
      if (!src) {
        result.errors.push(`Image tag ${i + 1} has no src attribute`);
        continue;
      }

      try {
        await this.processImage(img, src, htmlDir, result);
        result.imagesProcessed++;
      } catch (error) {
        result.errors.push(`Failed to process ${src}: ${error.message}`);
      }
    }

    // Save the modified HTML
    if (!this.options.dryRun) {
      // Get the modified HTML and preserve original formatting
      let modifiedHtml = $.html();
      
      // Fix common formatting issues caused by Cheerio
      modifiedHtml = this.preserveHtmlFormatting(htmlContent, modifiedHtml);
      
      if (this.options.updateOriginal) {
        // Update the original HTML file
        await fs.writeFile(htmlFilePath, modifiedHtml);
        console.log(chalk.green(`✓ Original HTML file updated: ${htmlFilePath}`));
      } else {
        // Save to output directory
        await fs.ensureDir(this.options.outputDir);
        const outputHtmlPath = path.join(this.options.outputDir, path.basename(htmlFilePath));
        await fs.writeFile(outputHtmlPath, modifiedHtml);
        result.filesCreated++;
        console.log(chalk.green(`✓ Updated HTML saved to: ${outputHtmlPath}`));
      }
    }

    return result;
  }

  async processImage(imgElement, src, htmlDir, result) {
    // Resolve the image path
    const imagePath = path.resolve(htmlDir, src);
    
    if (!await fs.pathExists(imagePath)) {
      throw new Error(`Image file not found: ${imagePath}`);
    }

    console.log(chalk.yellow(`Processing: ${src}`));

    // Get image info
    const imageInfo = await sharp(imagePath).metadata();
    const originalWidth = imageInfo.width;
    const originalHeight = imageInfo.height;

    // Filter sizes that are smaller than or equal to original width
    const validSizes = this.options.sizes.filter(size => size <= originalWidth);
    
    if (validSizes.length === 0) {
      throw new Error(`Original image (${originalWidth}px) is smaller than all target sizes`);
    }

    // Generate srcset entries
    const srcsetEntries = [];
    const imageBasename = path.parse(src).name;
    const imageExt = path.parse(src).ext;
    const imageDir = path.dirname(src);
    
    // Determine where to save images
    let outputImageDir;
    if (this.options.updateOriginal) {
      // Save images in the same directory as the original images
      outputImageDir = path.join(htmlDir, imageDir);
    } else {
      // Save images in the output directory
      outputImageDir = path.join(this.options.outputDir, imageDir);
    }
    
    if (!this.options.dryRun) {
      await fs.ensureDir(outputImageDir);
    }

    // Process each size
    for (const size of validSizes) {
      const outputFilename = `${imageBasename}-${size}w.${this.options.format}`;
      const outputPath = path.join(outputImageDir, outputFilename);
      const relativePath = path.join(imageDir, outputFilename).replace(/\\/g, '/');

      if (!this.options.dryRun) {
        // Calculate height maintaining aspect ratio
        const aspectRatio = originalHeight / originalWidth;
        const targetHeight = Math.round(size * aspectRatio);

        // Resize and save image
        await sharp(imagePath)
          .resize(size, targetHeight, {
            fit: 'inside',
            withoutEnlargement: true
          })
          .toFormat(this.options.format, {
            quality: this.options.quality
          })
          .toFile(outputPath);

        result.filesCreated++;
        console.log(chalk.gray(`  ✓ Created: ${outputFilename} (${size}x${targetHeight})`));
      } else {
        console.log(chalk.gray(`  → Would create: ${outputFilename} (${size}px wide)`));
      }

      srcsetEntries.push(`${relativePath} ${size}w`);
    }

    // Copy original image if preserveOriginal is true and we're not updating original
    if (this.options.preserveOriginal && !this.options.dryRun && !this.options.updateOriginal) {
      const originalOutputPath = path.join(outputImageDir, path.basename(src));
      await fs.copy(imagePath, originalOutputPath);
      result.filesCreated++;
      console.log(chalk.gray(`  ✓ Copied original: ${path.basename(src)}`));
    } else if (this.options.preserveOriginal && this.options.updateOriginal) {
      console.log(chalk.gray(`  ✓ Original image preserved in place: ${path.basename(src)}`));
    }

    // Update the img tag with srcset
    const srcsetValue = srcsetEntries.join(', ');
    imgElement.attr('srcset', srcsetValue);
    
    // Add sizes attribute if not present
    if (!imgElement.attr('sizes')) {
      imgElement.attr('sizes', '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw');
    }

    // Update src to point to a medium-sized version (or keep original)
    const mediumSize = validSizes[Math.floor(validSizes.length / 2)];
    const mediumFilename = `${imageBasename}-${mediumSize}w.${this.options.format}`;
    const mediumPath = path.join(imageDir, mediumFilename).replace(/\\/g, '/');
    imgElement.attr('src', mediumPath);

    console.log(chalk.green(`  ✓ Generated srcset with ${validSizes.length} sizes`));
  }

  // Utility method to preserve HTML formatting - minimal changes only
  preserveHtmlFormatting(originalHtml, modifiedHtml) {
    // Only make minimal formatting fixes to preserve the original structure
    // The goal is to change as little as possible - only what's absolutely necessary
    
    // Ensure the final HTML ends with the same line ending as the original
    if (originalHtml.endsWith('\n') && !modifiedHtml.endsWith('\n')) {
      modifiedHtml += '\n';
    } else if (!originalHtml.endsWith('\n') && modifiedHtml.endsWith('\n')) {
      modifiedHtml = modifiedHtml.replace(/\n$/, '');
    }
    
    return modifiedHtml;
  }

  // Utility method to get supported formats
  static getSupportedFormats() {
    return ['webp', 'jpeg', 'png', 'avif'];
  }

  // Utility method to validate options
  validateOptions() {
    if (!Array.isArray(this.options.sizes) || this.options.sizes.length === 0) {
      throw new Error('Sizes must be a non-empty array');
    }

    if (this.options.quality < 1 || this.options.quality > 100) {
      throw new Error('Quality must be between 1 and 100');
    }

    if (!SrcsetCreator.getSupportedFormats().includes(this.options.format)) {
      throw new Error(`Format must be one of: ${SrcsetCreator.getSupportedFormats().join(', ')}`);
    }
  }
}

module.exports = SrcsetCreator;
