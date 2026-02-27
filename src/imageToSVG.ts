import * as fs from "fs";
import * as path from "path";
import sharp from "sharp";
// eslint-disable-next-line @typescript-eslint/no-var-requires
const potrace = require("potrace");

/**
 * Supported image formats for conversion
 */
export type SupportedImageFormat = "png" | "jpeg" | "jpg";

/**
 * Options for SVG conversion
 */
export interface ConversionOptions {
  /** Turnpolicy: "black", "white", "left", "right", "minority", "majority" */
  turnpolicy?: "black" | "white" | "left" | "right" | "minority" | "majority";
  /** Threshold for edge detection (0-255) */
  threshold?: number;
  /** Minimum color count */
  alphamax?: number;
  /** Filter small speckles */
  despeckle?: boolean;
  /** Number of color layers to detect; if >1 enables color tracing */
  color?: number;
  /** Turdsize filter */
  turdsize?: number;
  /** When true, embed original raster inside SVG without vectorizing */
  embed?: boolean;
}

/**
 * Validates if the file is a supported image format
 * @param filePath - Path to the image file
 * @returns true if the file format is supported
 */
function isSupportedFormat(filePath: string): boolean {
  const ext = path.extname(filePath).toLowerCase().slice(1);
  return ["png", "jpeg", "jpg"].includes(ext);
}

/**
 * Converts an image file (PNG, JPEG, JPG) to SVG format
 * @param inputPath - Path to the input image file
 * @param outputPath - Path where the SVG file will be saved
 * @param options - Optional conversion parameters
 * @returns Promise that resolves with the SVG data
 *
 * @example
 * ```typescript
 * await imageToSVG('./image.png', './image.svg');
 * ```
 */
export async function imageToSVG(
  inputPath: string,
  outputPath: string,
  options: ConversionOptions = {}
): Promise<string> {
  // Validate input file exists
  if (!fs.existsSync(inputPath)) {
    throw new Error(`Input file not found: ${inputPath}`);
  }

  // Validate file format
  if (!isSupportedFormat(inputPath)) {
    throw new Error(
      `Unsupported file format. Supported formats: PNG, JPEG, JPG`
    );
  }

  try {
    const imageBuffer = fs.readFileSync(inputPath);

    // If user requested embedding, wrap original image in an SVG
    if (options.embed) {
      const metadata = await sharp(imageBuffer).metadata();
      const width = metadata.width || 0;
      const height = metadata.height || 0;
      const mime = `image/${path.extname(inputPath).slice(1)}`;
      const base64 = imageBuffer.toString("base64");
      // use viewBox plus 100% dimensions so the SVG will scale responsively
      const svgWrapper =
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">` +
        `<image href="data:${mime};base64,${base64}" width="${width}" height="${height}"/>` +
        `</svg>`;
      fs.writeFileSync(outputPath, svgWrapper);
      return svgWrapper;
    }

    // prepare bitmap for tracing
    let bitmapBuffer: Buffer;
    if (options.color && options.color > 1) {
      bitmapBuffer = await sharp(imageBuffer).toBuffer();
    } else {
      bitmapBuffer = await sharp(imageBuffer).grayscale().toBuffer();
    }

    const Potrace = potrace.Potrace;
    const tracer = new Potrace();

    await new Promise<void>((resolve, reject) => {
      tracer.loadImage(bitmapBuffer, (error: Error | null) => {
        if (error) reject(error);
        else resolve();
      });
    });

    tracer.setParameters({
      threshold: options.threshold,
      turnpolicy: options.turnpolicy || "minority",
      alphamax: options.alphamax,
      despeckle: options.despeckle,
      turdsize: options.turdsize,
      color: options.color,
    });

    const svgString = tracer.getSVG();
    fs.writeFileSync(outputPath, svgString);
    return svgString;
  } catch (error) {
    throw new Error(
      `Failed to convert image to SVG: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

/**
 * Converts an image file to SVG and returns the SVG string without saving to disk
 * @param inputPath - Path to the input image file
 * @param options - Optional conversion parameters
 * @returns Promise that resolves with the SVG string
 *
 * @example
 * ```typescript
 * const svgString = await imageToSVGString('./image.png');
 * console.log(svgString);
 * ```
 */
export async function imageToSVGString(
  inputPath: string,
  options: ConversionOptions = {}
): Promise<string> {
  // Validate input file exists
  if (!fs.existsSync(inputPath)) {
    throw new Error(`Input file not found: ${inputPath}`);
  }

  // Validate file format
  if (!isSupportedFormat(inputPath)) {
    throw new Error(
      `Unsupported file format. Supported formats: PNG, JPEG, JPG`
    );
  }

  try {
    const imageBuffer = fs.readFileSync(inputPath);

    if (options.embed) {
      const metadata = await sharp(imageBuffer).metadata();
      const width = metadata.width || 0;
      const height = metadata.height || 0;
      const mime = `image/${path.extname(inputPath).slice(1)}`;
      const base64 = imageBuffer.toString("base64");
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">` +
        `<image href="data:${mime};base64,${base64}" width="${width}" height="${height}"/>` +
        `</svg>`;
    }

    let bitmapBuffer: Buffer;
    if (options.color && options.color > 1) {
      bitmapBuffer = await sharp(imageBuffer).toBuffer();
    } else {
      bitmapBuffer = await sharp(imageBuffer).grayscale().toBuffer();
    }

    const Potrace = potrace.Potrace;
    const tracer = new Potrace();

    await new Promise<void>((resolve, reject) => {
      tracer.loadImage(bitmapBuffer, (error: Error | null) => {
        if (error) reject(error);
        else resolve();
      });
    });

    tracer.setParameters({
      threshold: options.threshold,
      turnpolicy: options.turnpolicy || "minority",
      alphamax: options.alphamax,
      despeckle: options.despeckle,
      turdsize: options.turdsize,
      color: options.color,
    });

    const svgString = tracer.getSVG();
    return svgString;
  } catch (error) {
    throw new Error(
      `Failed to convert image to SVG: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

/**
 * Batch convert multiple image files to SVG
 * @param inputDir - Directory containing image files
 * @param outputDir - Directory where SVG files will be saved
 * @param options - Optional conversion parameters
 * @returns Promise that resolves with an array of results
 *
 * @example
 * ```typescript
 * const results = await batchImageToSVG('./images', './svg-output');
 * console.log(`Converted ${results.length} images`);
 * ```
 */
export async function batchImageToSVG(
  inputDir: string,
  outputDir: string,
  options: ConversionOptions = {}
): Promise<{ success: string[]; failed: Array<{ file: string; error: string }> }> {
  // Validate directories
  if (!fs.existsSync(inputDir)) {
    throw new Error(`Input directory not found: ${inputDir}`);
  }

  // Create output directory if it doesn't exist
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const results = { success: [] as string[], failed: [] as Array<{ file: string; error: string }> };

  // Get all files in the input directory
  const files = fs.readdirSync(inputDir);

  for (const file of files) {
    const inputPath = path.join(inputDir, file);
    const stats = fs.statSync(inputPath);

    // Skip directories
    if (stats.isDirectory()) {
      continue;
    }

    // Check if file is a supported format
    if (!isSupportedFormat(file)) {
      continue;
    }

    try {
      const outputFileName = `${path.parse(file).name}.svg`;
      const outputPath = path.join(outputDir, outputFileName);

      await imageToSVG(inputPath, outputPath, options);
      results.success.push(outputFileName);
    } catch (error) {
      results.failed.push({
        file,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  return results;
}
