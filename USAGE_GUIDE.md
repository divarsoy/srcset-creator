# Srcset Creator - Usage Guide

## Quick Start

The Srcset Creator tool now supports updating your original HTML files in place with the new `--update-original` option.

## Two Main Usage Modes

### 1. Default Mode (Creates Copy)
```bash
node src/cli.js your-file.html
```
- Creates processed images in `./output/` directory
- Creates a copy of your HTML file in `./output/` with updated srcsets
- **Your original HTML file remains unchanged**

### 2. Update Original Mode (Modifies Original)
```bash
node src/cli.js your-file.html --update-original
```
- Creates processed images in the same directory as your original images
- **Updates your original HTML file directly** with srcsets
- No copy is created - your original file is modified

## Step-by-Step Instructions

### To Update Your Original HTML File:

1. **Navigate to your project directory** where your HTML file is located

2. **Run the tool with --update-original flag:**
   ```bash
   node /path/to/srcset-creator/src/cli.js index.html --update-original
   ```

3. **The tool will:**
   - Find all `<img>` tags in your HTML
   - Create multiple sized versions of each image (320px, 640px, 768px, 1024px, 1200px, 1920px)
   - Save the resized images in the same directory as your original images
   - Update your original HTML file with proper `srcset` attributes

### Example Transformation

**Before (your original HTML):**
```html
<img src="images/hero.jpg" alt="Hero Image">
```

**After (your HTML file is updated to):**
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

## File Structure After Processing

If your original structure was:
```
your-project/
├── index.html
└── images/
    └── hero.jpg
```

After running with `--update-original`, you'll have:
```
your-project/
├── index.html (updated with srcsets)
└── images/
    ├── hero.jpg (original)
    ├── hero-320w.webp
    ├── hero-640w.webp
    ├── hero-768w.webp
    ├── hero-1024w.webp
    └── hero-1200w.webp
```

## Additional Options

You can combine `--update-original` with other options:

```bash
# Custom sizes and quality
node src/cli.js index.html --update-original -s "480,768,1024" -q 90

# Different format
node src/cli.js index.html --update-original -f jpeg

# Preview what will happen (dry run)
node src/cli.js index.html --update-original --dry-run
```

## Safety Tips

1. **Always backup your files first** before using `--update-original`
2. **Use `--dry-run` first** to see what changes will be made
3. **Test with a copy** of your HTML file initially
4. **Commit your changes to version control** before running the tool

## Common Use Cases

### For Existing Websites
```bash
# Update your live website files
node src/cli.js index.html --update-original
```

### For Development
```bash
# Preview changes first
node src/cli.js index.html --update-original --dry-run

# Then apply changes
node src/cli.js index.html --update-original
```

### For High-Quality Images
```bash
# Use higher quality settings
node src/cli.js index.html --update-original -q 95 -f jpeg
```

## Troubleshooting

- **"Image file not found"**: Make sure image paths in your HTML are correct relative to the HTML file location
- **Permission errors**: Ensure you have write permissions to the directory containing your HTML and image files
- **Large images**: The tool automatically filters out sizes larger than your original image dimensions

## Performance Benefits

After processing, your website will:
- ✅ Load faster on mobile devices
- ✅ Use less bandwidth
- ✅ Provide better user experience
- ✅ Improve SEO scores
- ✅ Support modern image formats (WebP)

The browser will automatically choose the best image size for each device and screen resolution!
