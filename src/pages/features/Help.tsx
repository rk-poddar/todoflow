import PageTransition from "@/components/ui/PageTransition";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  AlertCircle,
  Command,
  Keyboard,
  LifeBuoy,
  Mail,
  MessageCircle,
  Plus,
  Search,
  Sparkles,
  Zap,
} from "lucide-react";

const Help = () => {
  return (
    <PageTransition>
      <div className="page-container py-4 px-2 xs:px-3 md:py-6 md:px-6">
        <div className="flex flex-col gap-3 md:gap-6">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold tracking-tight">Help Center</h1>
            <p className="text-sm text-muted-foreground">
              Get help with TodoFlow and learn about features
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card className="border border-border/40">
              <CardHeader className="space-y-1">
                <CardTitle className="text-base flex items-center gap-2">
                  <Keyboard className="h-4 w-4 text-primary" />
                  Keyboard Shortcuts
                </CardTitle>
                <CardDescription className="text-xs">Essential keyboard shortcuts to boost your productivity</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Create New Task</span>
                  <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                    <span className="text-xs">⌘</span>K
                  </kbd>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Quick Search</span>
                  <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                    <span className="text-xs">⌘</span>F
                  </kbd>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Toggle Sidebar</span>
                  <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                    <span className="text-xs">⌘</span>B
                  </kbd>
                </div>
              </CardContent>
            </Card>

            <Card className="border border-border/40">
              <CardHeader className="space-y-1">
                <CardTitle className="text-base flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  Quick Actions
                </CardTitle>
                <CardDescription className="text-xs">Common actions you can take in TodoFlow</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" size="sm" className="w-full justify-start gap-2 text-sm">
                  <Plus className="h-4 w-4" />
                  Create New Task
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start gap-2 text-sm">
                  <Search className="h-4 w-4" />
                  Search Tasks
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start gap-2 text-sm">
                  <Command className="h-4 w-4" />
                  Open Command Menu
                </Button>
              </CardContent>
            </Card>

            <Card className="border border-border/40">
              <CardHeader className="space-y-1">
                <CardTitle className="text-base flex items-center gap-2">
                  <LifeBuoy className="h-4 w-4 text-primary" />
                  Need Help?
                </CardTitle>
                <CardDescription className="text-xs">Get in touch with our support team</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" size="sm" className="w-full justify-start gap-2 text-sm">
                  <Mail className="h-4 w-4" />
                  Email Support
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start gap-2 text-sm">
                  <MessageCircle className="h-4 w-4" />
                  Live Chat
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start gap-2 text-sm">
                  <AlertCircle className="h-4 w-4" />
                  Report an Issue
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-semibold tracking-tight">
              Frequently Asked Questions
            </h2>
            <Card className="border border-border/40">
              <CardContent className="pt-6">
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="item-1">
                    <AccordionTrigger className="text-sm">How do I create a new task?</AccordionTrigger>
                    <AccordionContent className="text-sm">
                      You can create a new task in several ways:
                      <ul className="list-disc list-inside mt-2 space-y-1 text-muted-foreground text-xs">
                        <li>Click the "New Task" button in the sidebar</li>
                        <li>Use the keyboard shortcut ⌘K</li>
                        <li>Click the + button in any task list</li>
                      </ul>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="item-2">
                    <AccordionTrigger className="text-sm">How do I organize my tasks?</AccordionTrigger>
                    <AccordionContent className="text-sm">
                      TodoFlow offers several ways to organize your tasks:
                      <ul className="list-disc list-inside mt-2 space-y-1 text-muted-foreground text-xs">
                        <li>Create projects to group related tasks</li>
                        <li>Use tags to categorize tasks</li>
                        <li>Set due dates for time-sensitive tasks</li>
                        <li>Use priority levels to highlight important tasks</li>
                      </ul>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="item-3">
                    <AccordionTrigger className="text-sm">Can I collaborate with my team?</AccordionTrigger>
                    <AccordionContent className="text-sm">
                      Yes! TodoFlow supports team collaboration:
                      <ul className="list-disc list-inside mt-2 space-y-1 text-muted-foreground text-xs">
                        <li>Share projects with team members</li>
                        <li>Assign tasks to specific team members</li>
                        <li>Comment on tasks for discussion</li>
                        <li>Track team progress in real-time</li>
                      </ul>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="item-4">
                    <AccordionTrigger className="text-sm">How do I use the Voice Assistant?</AccordionTrigger>
                    <AccordionContent className="text-sm">
                      The Voice Assistant helps you manage tasks hands-free:
                      <ul className="list-disc list-inside mt-2 space-y-1 text-muted-foreground text-xs">
                        <li>Click the microphone icon or say "Hey TodoFlow"</li>
                        <li>Speak your command (e.g., "Create a new task")</li>
                        <li>The assistant will confirm and execute your command</li>
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>
          </div>

          <Card className="border border-border/40">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-4">
                <Zap className="h-5 w-5 text-primary" />
                <div>
                  <h3 className="text-base font-medium">Pro Tips</h3>
                  <p className="text-xs text-muted-foreground">
                    Get the most out of TodoFlow with these advanced features
                  </p>
                </div>
              </div>
              <Separator className="my-4" />
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1">
                  <h4 className="text-sm font-medium">Keyboard Mastery</h4>
                  <p className="text-xs text-muted-foreground">
                    Learn keyboard shortcuts to speed up your workflow. Most actions can be performed without touching the mouse.
                  </p>
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-medium">Voice Commands</h4>
                  <p className="text-xs text-muted-foreground">
                    Use voice commands for hands-free task management. Perfect for when you're multitasking.
                  </p>
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-medium">Smart Lists</h4>
                  <p className="text-xs text-muted-foreground">
                    Create custom smart lists that automatically organize tasks based on your criteria.
                  </p>
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-medium">Data Backup</h4>
                  <p className="text-xs text-muted-foreground">
                    Regularly backup your data to ensure your tasks are always safe and accessible.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageTransition>
  );
};

export default Help; 