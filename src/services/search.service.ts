import { INDEXES, initializeIndexes, SEARCHABLE_ATTRIBUTES, searchClient } from '@/lib/meilisearch'

export interface SearchOptions {
  limit?: number
  offset?: number
  filter?: string
  sort?: string[]
}

export interface SearchResult<T> {
  hits: T[]
  estimatedTotalHits: number
  processingTimeMs: number
}

export class SearchService {
  private static initialized = false;

  private static async ensureInitialized() {
    if (!this.initialized) {
      await initializeIndexes();
      this.initialized = true;
    }
  }

  static async search<T>(
    index: keyof typeof INDEXES,
    query: string,
    options: SearchOptions = {}
  ): Promise<SearchResult<T>> {
    await this.ensureInitialized();
    
    const indexClient = searchClient.index(INDEXES[index])
    
    const searchParams = {
      limit: options.limit || 20,
      offset: options.offset || 0,
      filter: options.filter,
      sort: options.sort,
      attributesToSearchOn: SEARCHABLE_ATTRIBUTES[index],
    }

    const results = await indexClient.search<T>(query, searchParams)
    
    return {
      hits: results.hits,
      estimatedTotalHits: results.estimatedTotalHits,
      processingTimeMs: results.processingTimeMs,
    }
  }

  static async addDocuments<T>(
    index: keyof typeof INDEXES,
    documents: T[]
  ): Promise<void> {
    await this.ensureInitialized();
    const indexClient = searchClient.index(INDEXES[index])
    await indexClient.addDocuments(documents)
  }

  static async updateDocuments<T>(
    index: keyof typeof INDEXES,
    documents: T[]
  ): Promise<void> {
    await this.ensureInitialized();
    const indexClient = searchClient.index(INDEXES[index])
    await indexClient.updateDocuments(documents)
  }

  static async deleteDocuments(
    index: keyof typeof INDEXES,
    documentIds: string[]
  ): Promise<void> {
    await this.ensureInitialized();
    const indexClient = searchClient.index(INDEXES[index])
    await indexClient.deleteDocuments(documentIds)
  }

  static async deleteAllDocuments(index: keyof typeof INDEXES): Promise<void> {
    await this.ensureInitialized();
    const indexClient = searchClient.index(INDEXES[index])
    await indexClient.deleteAllDocuments()
  }
} 