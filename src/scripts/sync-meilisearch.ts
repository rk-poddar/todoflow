import { INDEXES, searchClient } from '@/lib/meilisearch'
import { useDocumentStore } from '@/store/documentStore'
import { useTaskStore } from '@/store/taskStore'
import { useTeamStore } from '@/store/teamStore'

async function syncWithMeilisearch() {
  try {
    // Sync tasks
    const tasks = useTaskStore.getState().tasks
    const tasksIndex = searchClient.index(INDEXES.TASKS)
    await tasksIndex.addDocuments(tasks)
    console.log(`Synced ${tasks.length} tasks`)

    // Sync documents
    const documents = useDocumentStore.getState().documents
    const documentsIndex = searchClient.index(INDEXES.DOCUMENTS)
    await documentsIndex.addDocuments(documents)
    console.log(`Synced ${documents.length} documents`)

    // Sync team members
    const teamMembers = useTeamStore.getState().members
    const teamIndex = searchClient.index(INDEXES.TEAM)
    await teamIndex.addDocuments(teamMembers)
    console.log(`Synced ${teamMembers.length} team members`)

    console.log('Data sync completed successfully')
  } catch (error) {
    console.error('Error syncing data with Meilisearch:', error)
    throw error
  }
}

// Run the sync if this file is executed directly
if (require.main === module) {
  syncWithMeilisearch()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error)
      process.exit(1)
    })
}

export { syncWithMeilisearch }
