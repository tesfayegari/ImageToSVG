import { imageToSVG, imageToSVGString, batchImageToSVG } from "./imageToSVG";

/**
 * Example usage of the image to SVG conversion utility
 */
async function main() {
  try {
    // Example 1: Convert a single image to SVG and save
    console.log("Example 1: Converting image to SVG...");
    const svgOutput = await imageToSVG(
      "./sample.png",
      "./output.svg",
      {
        threshold: 128,
        turnpolicy: "minority",
        despeckle: true,
      }
    );
    console.log("✓ Image converted successfully!");
    console.log(`SVG file saved to: ./output.svg`);
    console.log(`SVG size: ${svgOutput.length} bytes\n`);

    // Example 2: Get SVG string without saving to file
    console.log("Example 2: Getting SVG as string...");
    const svgString = await imageToSVGString("./sample.png");
    console.log(`✓ SVG string retrieved (${svgString.length} bytes)\n`);

    // Example 3: Batch convert images in a directory
    console.log("Example 3: Batch converting images...");
    const batchResults = await batchImageToSVG(
      "./images",
      "./svg-output",
      {
        threshold: 128,
        despeckle: true,
      }
    );
    console.log(
      `✓ Converted ${batchResults.success.length} images successfully`
    );
    if (batchResults.failed.length > 0) {
      console.log(`✗ Failed to convert ${batchResults.failed.length} images:`);
      batchResults.failed.forEach(({ file, error }) => {
        console.log(`  - ${file}: ${error}`);
      });
    }
  } catch (error) {
    console.error("Error:", error);
  }
}

// Uncomment to run examples
// main();

export { imageToSVG, imageToSVGString, batchImageToSVG };
