import { QueryResult } from '@mastra/core';

import { libSQLClient, vectorStorage } from '../../infrastructure/storage';

export async function saveEmbeddings(
  embeddings: number[][],
  dimension: number,
  metadata?: Record<string, string | number>[]
) {
  const sources = [...new Set(metadata?.map((data) => data.source))];
  const sourcesPlaceholder = sources.map(() => '?').join(', ');
  const query = `
  DELETE FROM eleven
  WHERE json_extract(metadata, '$.source') = ${sourcesPlaceholder}
`;

  libSQLClient.execute(query, sources);

  await vectorStorage.createIndex({
    indexName: 'eleven',
    dimension: dimension,
  });

  vectorStorage.upsert({
    indexName: 'eleven',
    vectors: embeddings,
    metadata: metadata,
  });
}

export async function getEmbeddings(queryEmbedding: number[]): Promise<QueryResult[]> {
  return await vectorStorage.query({
    indexName: 'eleven',
    queryVector: queryEmbedding,
    topK: 3,
  });
}
