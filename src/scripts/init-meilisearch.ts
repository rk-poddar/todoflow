import { FILTERABLE_ATTRIBUTES, INDEXES, SEARCHABLE_ATTRIBUTES, searchClient } from '@/lib/meilisearch'

async function initializeMeilisearch() {
  try {
    // Initialize tasks index
    const tasksIndex = searchClient.index(INDEXES.TASKS)
    await tasksIndex.updateSearchableAttributes(SEARCHABLE_ATTRIBUTES[INDEXES.TASKS])
    await tasksIndex.updateFilterableAttributes(FILTERABLE_ATTRIBUTES[INDEXES.TASKS])
    await tasksIndex.updateSortableAttributes(['dueDate', 'createdAt', 'updatedAt'])
    await tasksIndex.updateRankingRules([
      'words',
      'typo',
      'proximity',
      'attribute',
      'sort',
      'exactness',
      'dueDate:asc',
      'createdAt:desc'
    ])

    // Initialize documents index
    const documentsIndex = searchClient.index(INDEXES.DOCUMENTS)
    await documentsIndex.updateSearchableAttributes(SEARCHABLE_ATTRIBUTES[INDEXES.DOCUMENTS])
    await documentsIndex.updateFilterableAttributes(FILTERABLE_ATTRIBUTES[INDEXES.DOCUMENTS])
    await documentsIndex.updateSortableAttributes(['createdAt', 'updatedAt'])
    await documentsIndex.updateRankingRules([
      'words',
      'typo',
      'proximity',
      'attribute',
      'sort',
      'exactness',
      'createdAt:desc'
    ])

    // Initialize team index
    const teamIndex = searchClient.index(INDEXES.TEAM)
    await teamIndex.updateSearchableAttributes(SEARCHABLE_ATTRIBUTES[INDEXES.TEAM])
    await teamIndex.updateFilterableAttributes(FILTERABLE_ATTRIBUTES[INDEXES.TEAM])
    await teamIndex.updateSortableAttributes(['name'])
    await teamIndex.updateRankingRules([
      'words',
      'typo',
      'proximity',
      'attribute',
      'sort',
      'exactness'
    ])

    console.log('Meilisearch indexes initialized successfully')
  } catch (error) {
    console.error('Error initializing Meilisearch:', error)
    throw error
  }
}

// Run the initialization if this file is executed directly
if (require.main === module) {
  initializeMeilisearch()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error)
      process.exit(1)
    })
}

export { initializeMeilisearch }
