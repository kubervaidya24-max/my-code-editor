import { saveTemplateStructureToJson, readTemplateStructureFromJson } from './features/playground/lib/path-to-json';
import path from 'path';

(async () => {
  const templatePath = '/vibe-code-starters/react-ts';
  const templateKey = 'REACT';
  
  const inputPath = path.join(process.cwd(), templatePath);
  const outputFile = path.join(process.cwd(), `output/${templateKey}.json`);

  console.log('inputPath:', inputPath);
  console.log('outputFile:', outputFile);

  try {
    await saveTemplateStructureToJson(inputPath, outputFile);
    console.log('saved successfully');
    const result = await readTemplateStructureFromJson(outputFile);
    console.log('read successfully, items count:', result.items?.length);
  } catch (e) {
    console.error('Error:', e);
  }
})();
