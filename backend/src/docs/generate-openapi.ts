import fs from "fs";
import path from "path";
import { openApiDocument } from "./openapi";

const outputDir = path.resolve(process.cwd(), "docs");
const outputPath = path.resolve(outputDir, "openapi.json");

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(outputPath, JSON.stringify(openApiDocument, null, 2));

// eslint-disable-next-line no-console
console.log(`OpenAPI spec generated: ${outputPath}`);
