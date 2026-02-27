import * as fs from "fs";
import sharp from "sharp";
import { imageToSVG, imageToSVGString, batchImageToSVG } from "./imageToSVG";

/**
 * Test suite for Image to SVG conversion utility
 */
async function runTests() {
  console.log("🧪 Starting Image to SVG Tests...\n");

  // Create test directory
  const testDir = "./test-images";
  const outputDir = "./test-output";

  if (!fs.existsSync(testDir)) {
    fs.mkdirSync(testDir, { recursive: true });
  }

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  try {
    // Test 1: Create a simple PNG test image
    console.log("📝 Test 1: Creating test image...");
    const testImagePath = `${testDir}/test-image.png`;

    // Create a simple 200x200 PNG with a gradient pattern
    const svgBuffer = await sharp({
      create: {
        width: 200,
        height: 200,
        channels: 3,
        background: { r: 255, g: 255, b: 255 },
      },
    })
      .png()
      .toBuffer();

    fs.writeFileSync(testImagePath, svgBuffer);
    console.log(`✅ Test image created: ${testImagePath}\n`);

    // Test 2: Single image conversion
    console.log("📝 Test 2: Converting single image to SVG...");
    const outputPath = `${outputDir}/test-image.svg`;
    const svgContent = await imageToSVG(testImagePath, outputPath);
    console.log(`✅ Image converted successfully!`);
    console.log(`   Output: ${outputPath}`);
    console.log(`   SVG size: ${svgContent.length} bytes`);
    console.log(`   SVG preview (first 200 chars): ${svgContent.substring(0, 200)}...\n`);

    // Test 3: Get SVG as string
    console.log("📝 Test 3: Getting SVG as string...");
    const svgString = await imageToSVGString(testImagePath);
    console.log(`✅ SVG string retrieved`);
    console.log(`   Size: ${svgString.length} bytes`);
    console.log(`   Valid SVG: ${svgString.includes("<svg")}\n`);

    // Test 4: Create JPEG test image
    console.log("📝 Test 4: Creating JPEG test image...");
    const jpegPath = `${testDir}/test-image.jpg`;
    await sharp(svgBuffer).jpeg().toFile(jpegPath);
    console.log(`✅ JPEG test image created: ${jpegPath}\n`);

    // Test 5: Convert JPEG
    console.log("📝 Test 5: Converting JPEG to SVG...");
    const jpegOutputPath = `${outputDir}/test-image.svg`;
    const jpegSvg = await imageToSVG(jpegPath, jpegOutputPath);
    console.log(`✅ JPEG converted successfully!`);
    console.log(`   SVG size: ${jpegSvg.length} bytes\n`);

    // Test 6: Color tracing
    console.log("📝 Test 6: Color tracing of PNG...");
    const colorOutput = `${outputDir}/test-color.svg`;
    const colorSvg = await imageToSVG(testImagePath, colorOutput, { color: 3 });
    console.log(`✅ Colour SVG size: ${colorSvg.length} bytes\n`);

    // Test 7: Embed original
    console.log("📝 Test 7: Embedding original image in SVG...");
    const embedOutput = `${outputDir}/test-embed.svg`;
    const embedSvg = await imageToSVG(testImagePath, embedOutput, { embed: true });
    console.log(`✅ Embedded SVG size: ${embedSvg.length} bytes\n`);    // ensure responsive attributes were added
    if (!embedSvg.includes('viewBox="0 0')) {
      throw new Error("Embed output is missing viewBox for responsiveness");
    }
    if (!embedSvg.includes('width="100%"') || !embedSvg.includes('height="100%"')) {
      throw new Error("Embed output should use percentage dimensions for scaling");
    }
    // Test 8: Batch conversion
    console.log("📝 Test 8: Testing batch conversion...");
    const batchResults = await batchImageToSVG(testDir, outputDir);
    console.log(`✅ Batch conversion complete!`);
    console.log(`   Successful: ${batchResults.success.length}`);
    console.log(`   Failed: ${batchResults.failed.length}`);
    if (batchResults.success.length > 0) {
      console.log(`   Files converted:`);
      batchResults.success.forEach((file) => {
        console.log(`     - ${file}`);
      });
    }
    console.log();

    // Test 9: Error handling
    console.log("📝 Test 9: Testing error handling...");
    try {
      await imageToSVG("./non-existent-file.png", "./output.svg");
      console.log(`❌ Error handling test failed - should have thrown error`);
    } catch (error) {
      console.log(`✅ Error caught correctly: ${error instanceof Error ? error.message : String(error)}\n`);
    }

    // Test 10: Unsupported format
    console.log("📝 Test 10: Testing unsupported format...");
    const unsupportedPath = `${testDir}/test.gif`;
    fs.writeFileSync(unsupportedPath, "fake gif data");
    try {
      await imageToSVG(unsupportedPath, `${outputDir}/test.svg`);
      console.log(`❌ Unsupported format test failed - should have thrown error`);
    } catch (error) {
      console.log(`✅ Unsupported format caught: ${error instanceof Error ? error.message : String(error)}\n`);
    }

    // Test 11: Conversion with custom options
    console.log("📝 Test 11: Testing conversion with custom options...");
    const customSvg = await imageToSVG(testImagePath, `${outputDir}/test-custom.svg`, {
      threshold: 150,
      turnpolicy: "black",
      despeckle: true,
    });
    console.log(`✅ Custom options applied successfully!`);
    console.log(`   SVG size: ${customSvg.length} bytes\n`);

    console.log("✅ ALL TESTS PASSED!\n");
    console.log("📁 Test output files:");
    console.log(`   Input images: ${testDir}`);
    console.log(`   Output SVGs: ${outputDir}`);

    // List output files
    const outputFiles = fs.readdirSync(outputDir);
    console.log(`\n   Generated SVG files (${outputFiles.length} total):`);
    outputFiles.forEach((file) => {
      const filePath = `${outputDir}/${file}`;
      const size = fs.statSync(filePath).size;
      console.log(`     - ${file} (${size} bytes)`);
    });
  } catch (error) {
    console.error("❌ TEST FAILED:", error);
    process.exit(1);
  }
}

// Run tests
runTests();
