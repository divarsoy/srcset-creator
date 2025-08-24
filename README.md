# Srcset Creator

A powerful command-line tool that automatically generates responsive image srcsets from HTML files. This tool parses HTML files, finds all `<img>` tags, resizes the original images to multiple sizes, and updates the HTML with proper `srcset` attributes for optimal web performance across different devices and viewports.

## Features

- 🖼️ **Automatic Image Processing**: Finds all `<img>` tags in HTML files
- 📱 **Responsive Image Generation**: Creates multiple image sizes for different devices
- 🎨 **Modern Format Support**: Supports WebP, JPEG, PNG, and AVIF formats
- ⚡ **Performance Optimized**: Configurable quality settings and smart compression
- 🔧 **Flexible Configuration**: Customizable image sizes, output formats, and quality
- 🚀 **Easy to Use**: Simple command-line interface
- 🔍 **Dry Run Mode**: Preview changes before processing
- 📁 **Organized Output**: Maintains directory structure in output

## Installation

### Prerequisites

- Node.js 14.0.0 or highe
- npm or yarn

### Install Dependencies

```bash
npm install
```

### Make CLI Executable (Optional)

```bash
npm link
```

After linking, you can use `srcset-creator` command globally.

## Usage

### Basic Usage

```bash
node src/cli.js <html-file> [options]
```

### Examples

#### Process HTML file with default settings
```bash
node src/cli.js index.html
```

#### Custom output directory and sizes
```bash
node src/cli.js index.html -o ./dist -s "480,768,1024,1440"
```

#### High quality WebP images
```bash
node src/cli.js index.html -f webp -q 90
```

#### Dry run to preview changes
```bash
node src/cli.js index.html --dry-run
```

#### Update original HTML file in place
```bash
node src/cli.js index.html --update-original
```

#### Full example with all options
```bash
node src/cli.js src/index.html \
  --output ./build \
  --sizes "320,640,768,1024,1200,1920" \
  --quality 85 \
  --format webp \
  --preserve-original
```

## Command Line Options

| Option | Short | Description | Default |
|--------|-------|-------------|---------|
| `--output <dir>` | `-o` | Output directory for processed files | `./output` |
| `--sizes <sizes>` | `-s` | Comma-separated list of image widths | `320,640,768,1024,1200,1920` |
| `--quality <quality>` | `-q` | Image quality (1-100) | `80` |
| `--format <format>` | `-f` | Output format (webp,jpeg,png,avif) | `webp` |
| `--dry-run` | | Show what would be done without making changes | `false` |
| `--preserve-original` | | Keep original images alongside resized versions | `true` |
| `--update-original` | | Update the original HTML file instead of creating a copy | `false` |

## How It Works

1. **HTML Parsing**: The tool uses Cheerio to parse HTML and find all `<img>` tags
2. **Image Analysis**: For each image, it reads the original dimensions using Sharp
3. **Size Filtering**: Only generates sizes smaller than or equal to the original image width
4. **Image Resizing**: Creates multiple versions of each image at specified widths
5. **Srcset Generation**: Updates HTML with `srcset` and `sizes` attributes
6. **Output**: Saves processed images and updated HTML to the output directory

## Generated HTML Structure

### Before Processing
```html
<img src="images/hero.jpg" alt="Hero Image">
```

### After Processing
```html
<img src="images/hero-1024w.webp" 
     alt="Hero Image"
     srcset="images/hero-320w.webp 320w, 
             images/hero-640w.webp 640w, 
             images/hero-768w.webp 768w, 
             images/hero-1024w.webp 1024w, 
             images/hero-1200w.webp 1200w"
     sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw">
```

## File Structure

```
srcset-creator/
├── src/
│   ├── cli.js          # Command line interface
│   └── index.js        # Main SrcsetCreator class
├── test/
│   ├── sample.html     # Sample HTML file for testing
│   └── test.js         # Test suite
├── package.json        # Project configuration
└── README.md          # This file
```

## API Usage

You can also use the SrcsetCreator class programmatically:

```javascript
const SrcsetCreator = require('./src/index.js');

const creator = new SrcsetCreator({
  outputDir: './output',
  sizes: [320, 640, 768, 1024, 1200, 1920],
  quality: 80,
  format: 'webp',
  dryRun: false,
  preserveOriginal: true
});

async function processImages() {
  try {
    const result = await creator.processHtmlFile('index.html');
    console.log(`Processed ${result.imagesProcessed} images`);
    console.log(`Created ${result.filesCreated} files`);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

processImages();
```

## Configuration Options

### Image Sizes
The default sizes are optimized for common breakpoints:
- **320px**: Mobile phones (portrait)
- **640px**: Mobile phones (landscape) / Small tablets
- **768px**: Tablets (portrait)
- **1024px**: Tablets (landscape) / Small laptops
- **1200px**: Desktop screens
- **1920px**: Large desktop screens / HD displays

### Image Formats
- **WebP**: Modern format with excellent compression (recommended)
- **JPEG**: Universal compatibility, good for photos
- **PNG**: Best for images with transparency
- **AVIF**: Next-generation format with superior compression

### Quality Settings
- **60-70**: High compression, smaller files, some quality loss
- **80-85**: Balanced compression and quality (recommended)
- **90-95**: High quality, larger files
- **95-100**: Maximum quality, largest files

## Testing

Run the test suite:

```bash
npm test
```

The test suite includes:
- Dry run functionality testing
- Options validation
- Error handling
- Format support verification

## Performance Benefits

Using responsive images with srcsets provides several benefits:

1. **Faster Loading**: Smaller images load faster on mobile devices
2. **Bandwidth Savings**: Users download only the image size they need
3. **Better UX**: Faster page loads improve user experience
4. **SEO Benefits**: Page speed is a ranking factor
5. **Modern Formats**: WebP and AVIF provide better compression than JPEG/PNG

## Browser Support

The generated srcset attributes are supported by:
- Chrome 38+
- Firefox 38+
- Safari 9+
- Edge 13+
- iOS Safari 9+
- Android Browser 4.4+

For older browsers, the `src` attribute serves as a fallback.

## Troubleshooting

### Common Issues

1. **"Image file not found"**
   - Ensure image paths in HTML are correct relative to the HTML file
   - Check that image files exist in the specified locations

2. **"Original image is smaller than all target sizes"**
   - Use smaller target sizes or higher resolution source images
   - Consider using `--sizes` option with appropriate values

3. **Sharp installation issues**
   - Sharp requires native dependencies
   - Try `npm rebuild sharp` or `npm install --platform=darwin --arch=x64 sharp`

### Debug Mode

Enable debug mode for detailed error information:

```bash
DEBUG=1 node src/cli.js index.html
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Changelog

### v1.0.0
- Initial release
- HTML parsing and image processing
- Multiple format support (WebP, JPEG, PNG, AVIF)
- Configurable sizes and quality
- Dry run mode
- Command line interface
