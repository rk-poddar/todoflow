"use client"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { useSearch } from "@/context/search-context"
import { cn } from "@/lib/utils"
import { AnimatePresence, motion } from "framer-motion"
import { FileText, ListTodo, Plus, Search, Users } from "lucide-react"
import * as React from "react"
import { useNavigate } from "react-router-dom"
import { useDebouncedCallback } from "use-debounce"

interface SearchResult {
  id: string;
  title: string;
  description?: string;
  type: 'task' | 'document' | 'team' | 'action';
  path: string;
  icon: React.ElementType;
}

const getIconForType = (type: 'task' | 'document' | 'team' | 'action'): React.ElementType => {
  switch (type) {
    case 'task':
      return ListTodo;
    case 'document':
      return FileText;
    case 'team':
      return Users;
    case 'action':
      return Plus;
    default:
      return ListTodo;
  }
}

export function GlobalSearch() {
  const { searchResults, isLoading, performSearch } = useSearch()
  const [isOpen, setIsOpen] = React.useState(false)
  const [localQuery, setLocalQuery] = React.useState("")
  const [selectedIndex, setSelectedIndex] = React.useState(0)
  const [, setIsNavigating] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  // Debounced search function
  const debouncedSearch = useDebouncedCallback(
    (value: string) => {
      if (value.trim()) {
        performSearch(value)
      }
    },
    500 // 500ms delay
  )

  // Reset selected index when results change
  React.useEffect(() => {
    setSelectedIndex(0)
  }, [searchResults])

  // Focus input when dialog opens
  React.useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 0)
      setSelectedIndex(0)
      setIsNavigating(false)
    }
  }, [isOpen])

  // Handle keyboard shortcuts
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'f')) {
        e.preventDefault()
        setIsOpen(true)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setLocalQuery(value)
    // Use debounced search instead of immediate API call
    debouncedSearch(value)
  }

  const handleKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setIsOpen(false)
      setLocalQuery('')
      debouncedSearch.cancel() // Cancel any pending debounced searches
    } else if (e.key === 'Enter') {
      e.preventDefault()
      debouncedSearch.cancel() // Cancel any pending debounced searches
      if (allResults[selectedIndex]) {
        handleSelect(allResults[selectedIndex].path)
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setIsNavigating(true)
      setSelectedIndex(prev => Math.min(prev + 1, allResults.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setIsNavigating(true)
      setSelectedIndex(prev => Math.max(prev - 1, 0))
    }
  }

  const handleSelect = (path: string) => {
    setIsOpen(false)
    setLocalQuery('')
    navigate(path)
  }

  // Combine search results with quick actions
  const allResults: SearchResult[] = [
    ...searchResults.hits.map(result => ({
      ...result,
      type: 'task' as const,
      path: `/tasks/${result.id}`,
      icon: getIconForType('task')
    })),
    {
      id: 'new-task',
      title: 'New Task',
      description: 'Create a new task',
      type: 'action' as const,
      path: '/task?new=true',
      icon: getIconForType('action')
    },
    {
      id: 'new-event',
      title: 'New Event',
      description: 'Create a new calendar event',
      type: 'action' as const,
      path: '/calendar',
      icon: getIconForType('action')
    }
  ]

  // Clean up debounced function on unmount
  React.useEffect(() => {
    return () => {
      debouncedSearch.cancel()
    }
  }, [debouncedSearch])

  return (
    <>
      <Button
        variant="outline"
        className="relative h-9 w-9 p-0 xl:h-10 xl:w-60 xl:justify-start xl:px-3 xl:py-2 hover:bg-accent/50 transition-colors"
        onClick={() => setIsOpen(true)}
      >
        <Search className="h-4 w-4 xl:mr-2" />
        <span className="hidden xl:inline-flex">Search tasks...</span>
        <span className="sr-only">Search tasks</span>
        <kbd className="pointer-events-none absolute right-1.5 top-1.5 hidden h-6 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 xl:flex">
          <span className="text-xs">⌘</span>K
        </kbd>
      </Button>

      <Dialog open={isOpen} onOpenChange={(open) => {
        setIsOpen(open)
        if (!open) {
          setLocalQuery('')
        }
      }}>
        <DialogContent className="fixed left-[50%] top-[50%] z-50 grid w-full max-w-[640px] translate-x-[-50%] translate-y-[-50%] gap-0 border bg-background p-0 shadow-lg duration-200 sm:rounded-lg md:w-full max-h-[85vh]">
          <div className="flex flex-col h-full max-w-[640px]">
            <div className="flex items-center border-b border-border flex-shrink-0 relative px-4">
              <Search className="absolute left-4 h-4 w-4 text-muted-foreground" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Type a command or search..."
                className="flex h-14 w-full bg-transparent py-3 pl-8 pr-16 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                value={localQuery}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
              />
            </div>

            <div className="flex-1 overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                {isLoading ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center justify-center h-[calc(85vh-3.5rem)]"
                  >
                    <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent"></div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="results"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-full"
                  >
                    {allResults.length > 0 ? (
                      <ScrollArea className="h-[calc(85vh-3.5rem)] px-4 max-w-[640px]">
                        <div className="py-3">
                          <div className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">
                            SEARCH RESULTS
                          </div>
                          <motion.div 
                            className="mt-2 space-y-0.5"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ staggerChildren: 0.1 }}
                          >
                            {allResults.map((result, index) => {
                              const Icon = result.icon
                              const isSelected = index === selectedIndex

                              return (
                                <motion.button
                                  key={result.id}
                                  initial={{ opacity: 0, x: -20 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  className={cn(
                                    "flex w-full items-center gap-3 px-4 py-3 text-sm transition-colors rounded-lg group text-left max-w-[604px]",
                                    isSelected 
                                      ? "bg-accent text-accent-foreground" 
                                      : "text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground"
                                  )}
                                  onClick={() => handleSelect(result.path)}
                                  onMouseEnter={() => {
                                    setIsNavigating(true)
                                    setSelectedIndex(index)
                                  }}
                                >
                                  <div className={cn(
                                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors",
                                    isSelected
                                      ? "bg-accent-foreground/10 text-accent-foreground"
                                      : "bg-muted text-muted-foreground group-hover:text-accent-foreground"
                                  )}>
                                    <Icon className="h-4 w-4" />
                                  </div>
                                  <div className="flex flex-col flex-1 min-w-0">
                                    <span className="truncate">{result.title}</span>
                                    {result.description && (
                                      <span className="text-xs text-muted-foreground/70 truncate">
                                        {result.description}
                                      </span>
                                    )}
                                  </div>
                                  {result.type === 'action' && (
                                    <span className="text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground shrink-0">
                                      Action
                                    </span>
                                  )}
                                </motion.button>
                              )
                            })}
                          </motion.div>
                        </div>
                        <ScrollBar />
                      </ScrollArea>
                    ) : localQuery ? (
                      <div className="px-4 py-6">
                        <div className="text-sm text-muted-foreground mb-1">
                          No results found
                        </div>
                        <div className="text-xs text-muted-foreground/70">
                          Try searching for something else
                        </div>
                      </div>
                    ) : (
                      <div className="px-4 py-6">
                        <div className="text-sm text-muted-foreground mb-1">
                          Type to start searching
                        </div>
                        <div className="text-xs text-muted-foreground/70">
                          Search for tasks, events, or use quick actions
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
} 