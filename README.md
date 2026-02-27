# Image to SVG Utility

A TypeScript utility function that converts image files (PNG, JPEG, JPG) to SVG format for web use.

## Features

- ✅ Supports PNG, JPEG, and JPG formats
- ✅ Converts raster images to vector SVG format (monochrome or colour)
- ✅ Option to embed the original bitmap directly inside an SVG
- ✅ Optimizable conversion parameters (threshold, turnpolicy, despeckle, etc.)
- ✅ Single image conversion
- ✅ Get SVG as string without saving to disk
- ✅ Batch conversion of multiple images
- ✅ Built with TypeScript for type safety
- ✅ Uses `potrace` for high-quality vectorization
- ✅ Uses `sharp` for fast image processing

## Installation

1. Install dependencies:
```bash
npm install
```

2. Build the TypeScript:
```bash
npm run build
```

## Usage

### Single Image Conversion (Save to File)

```typescript
import { imageToSVG } from './src/imageToSVG';

// basic monochrome trace
await imageToSVG('./input.png', './output.svg', {
  threshold: 128,
  turnpolicy: 'minority',
  despeckle: true
});

// colour trace (4 layers)
await imageToSVG('./input.png', './output_color.svg', {
  color: 4,
  threshold: 128
});

// embed original bitmap inside SVG (output will include a viewBox and 100% dimensions
// so it will scale responsively in a container)
await imageToSVG('./input.png', './output_embedded.svg', {
  embed: true
});
```

### Get SVG String (Without Saving)

```typescript
import { imageToSVGString } from './src/imageToSVG';

const svgString = await imageToSVGString('./input.png');
console.log(svgString); // SVG content as string
```

### Batch Convert Multiple Images

```typescript
import { batchImageToSVG } from './src/imageToSVG';

const results = await batchImageToSVG('./images-folder', './svg-output', {
  threshold: 128,
  despeckle: true
});

console.log(`Success: ${results.success.length}`);
console.log(`Failed: ${results.failed.length}`);
```

## API Reference

### `imageToSVG(inputPath, outputPath, options?)`

Converts an image file to SVG and saves it to disk.

**Parameters:**
- `inputPath` (string): Path to the input image file
- `outputPath` (string): Path where the SVG will be saved
- `options` (ConversionOptions, optional): Conversion settings

**Returns:** Promise<string> - The SVG content

### `imageToSVGString(inputPath, options?)`

Converts an image file to SVG and returns the string without saving.

**Parameters:**
- `inputPath` (string): Path to the input image file
- `options` (ConversionOptions, optional): Conversion settings

**Returns:** Promise<string> - The SVG content

### `batchImageToSVG(inputDir, outputDir, options?)`

Converts all supported images in a directory to SVG format.

**Parameters:**
- `inputDir` (string): Directory containing image files
- `outputDir` (string): Directory where SVG files will be saved
- `options` (ConversionOptions, optional): Conversion settings

**Returns:** Promise with success and failed conversion results

## Conversion Options

```typescript
interface ConversionOptions {
  turnpolicy?: "black" | "white" | "left" | "right" | "minority" | "majority";
  threshold?: number;        // Edge detection threshold (0-255)
  alphamax?: number;        // Minimum color count
  despeckle?: boolean;      // Filter small speckles
  color?: number;           // Number of color layers
  turdsize?: number;        // Turdsize filter
  embed?: boolean;           // If true, the original raster is embedded in the SVG. The generated
                            // SVG will include a viewBox and percentage width/height so it scales
                            // responsively in web layouts.
}
```

## Supported Image Formats

- PNG (.png)
- JPEG (.jpeg)
- JPG (.jpg)

## Dependencies

- **potrace**: Image vectorization library for high-quality SVG conversion
- **sharp**: Fast image processing library
- **TypeScript**: Type-safe development

## Examples

See [src/index.ts](src/index.ts) for example usage.

## License

MIT
