import { MeiliSearch } from 'meilisearch'

// Initialize the Meilisearch client
export const searchClient = new MeiliSearch({
  host: import.meta.env.VITE_MEILISEARCH_HOST,
  apiKey: import.meta.env.VITE_MEILISEARCH_KEY,
})

// Define searchable indexes
export const INDEXES = {
  TASKS: 'tasks',
  DOCUMENTS: 'documents',
  TEAM: 'team',
} as const

type IndexKey = keyof typeof INDEXES

// Define searchable attributes for each index
export const SEARCHABLE_ATTRIBUTES: Record<IndexKey, string[]> = {
  TASKS: ['title', 'description', 'tags'],
  DOCUMENTS: ['title', 'content'],
  TEAM: ['name', 'email', 'role'],
}

// Define filterable attributes for each index
export const FILTERABLE_ATTRIBUTES: Record<IndexKey, string[]> = {
  TASKS: ['status', 'priority', 'dueDate', 'assigneeId'],
  DOCUMENTS: ['type', 'createdAt', 'updatedAt'],
  TEAM: ['role', 'status'],
}

// Initialize indexes if they don't exist
export async function initializeIndexes() {
  try {
    console.log('Starting Meilisearch initialization...');
    
    // Create and configure tasks index
    const tasksIndex = searchClient.index(INDEXES.TASKS)
    console.log('Configuring tasks index...');
    await tasksIndex.updateSettings({
      searchableAttributes: SEARCHABLE_ATTRIBUTES.TASKS,
      filterableAttributes: FILTERABLE_ATTRIBUTES.TASKS,
      sortableAttributes: ['dueDate', 'createdAt', 'updatedAt'],
    })
    console.log('Tasks index configured');

    // Create and configure documents index
    const documentsIndex = searchClient.index(INDEXES.DOCUMENTS)
    console.log('Configuring documents index...');
    await documentsIndex.updateSettings({
      searchableAttributes: SEARCHABLE_ATTRIBUTES.DOCUMENTS,
      filterableAttributes: FILTERABLE_ATTRIBUTES.DOCUMENTS,
      sortableAttributes: ['createdAt', 'updatedAt'],
    })
    console.log('Documents index configured');

    // Create and configure team index
    const teamIndex = searchClient.index(INDEXES.TEAM)
    console.log('Configuring team index...');
    await teamIndex.updateSettings({
      searchableAttributes: SEARCHABLE_ATTRIBUTES.TEAM,
      filterableAttributes: FILTERABLE_ATTRIBUTES.TEAM,
      sortableAttributes: ['name'],
    })
    console.log('Team index configured');

    console.log('Meilisearch indexes initialized successfully')
  } catch (error) {
    console.error('Error initializing Meilisearch indexes:', error)
    throw error
  }
} 