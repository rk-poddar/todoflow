import { ReactNode, useEffect } from "react";
import { useApp } from "../../context/AppContext";
import { useCompact } from "../../hooks/use-compact";
import { useIsMobile } from "../../hooks/use-mobile";
import { cn } from "../../lib/utils";
import { SearchService } from "../../services/search.service";
import { useTaskStore } from "../../store/taskStore";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

interface LayoutProps {
  children: ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const { sidebarOpen } = useApp();
  const isMobile = useIsMobile();
  const { getCompactClass } = useCompact();
  const { tasks } = useTaskStore();

  useEffect(() => {
    // Sync tasks with Meilisearch when the app starts
    if (tasks.length > 0) {
      SearchService.addDocuments('TASKS', tasks);
    }
  }, [tasks]);
  
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <div className="flex flex-1 overflow-hidden mt-16">
        <Sidebar />
        <main
          className={cn(
            "flex-1 flex flex-col overflow-y-auto transition-all duration-300 relative w-full",
            !isMobile && sidebarOpen ? "md:ml-64" : "md:ml-16",
            isMobile && "ml-0"
          )}
        >
          <div className={getCompactClass("px-6 py-6 max-w-7xl w-full mx-auto")}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}; 