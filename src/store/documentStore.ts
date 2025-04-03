import { create } from 'zustand'

export interface Document {
  id: string
  title: string
  content: string
  type: string
  createdAt: string
  updatedAt: string
}

interface DocumentStore {
  documents: Document[]
  addDocument: (document: Document) => void
  updateDocument: (document: Document) => void
  deleteDocument: (id: string) => void
}

export const useDocumentStore = create<DocumentStore>((set) => ({
  documents: [],
  addDocument: (document) =>
    set((state) => ({
      documents: [...state.documents, document],
    })),
  updateDocument: (document) =>
    set((state) => ({
      documents: state.documents.map((d) =>
        d.id === document.id ? document : d
      ),
    })),
  deleteDocument: (id) =>
    set((state) => ({
      documents: state.documents.filter((d) => d.id !== id),
    })),
})) 