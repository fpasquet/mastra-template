import { createStep } from '@mastra/core';
import { MDocument } from '@mastra/rag';
import { promises as fs } from 'fs';
import path from 'path';
import z from 'zod';

import { chunkSchema } from '../schemas/chunk-schema';

export const transformFileIntoChunks = createStep({
  id: 'transform-file-into-chunks',
  description: 'Transform a file into chunks, given a file path',
  inputSchema: z.object({
    fileName: z.string().describe('The name of the file to chunk'),
  }),
  outputSchema: z.object({
    textChunks: z.array(chunkSchema).describe('The array of chunks'),
  }),
  execute: async ({ inputData, mastra }) => {
    const { fileName } = inputData;
    let fileContent = '';
    const rootDir = process.env.MASTRA_ROOT || process.cwd();
    const filePath = path.join(rootDir, 'public', fileName);
    mastra.getLogger().info(filePath);

    try {
      const content = await fs.readFile(filePath, 'utf-8');
      fileContent = content;
    } catch (error) {
      mastra.getLogger().error(`Error reading ${filePath}: ${error.message ?? 'erreur'}`);
      throw error;
    }

    const doc = MDocument.fromMarkdown(fileContent, { source: fileName });
    const chunks = await doc.chunk({
      strategy: 'recursive',
      maxSize: 2000,
      overlap: 200,
    });

    const textChunks = chunks.map((chunk: z.infer<typeof chunkSchema>) => ({
      text: chunk.text,
      metadata: {
        source: chunk.metadata.source ?? 'unknown',
      },
    }));

    return { textChunks };
  },
});
