import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { TaskProgress } from '@/components/ui/task-progress';
import { TeamMember, useMemberStore } from '@/store/memberStore';
import { TaskStatus, useTaskStore } from '@/store/taskStore';
import { format } from 'date-fns';
import { BarChart, Calendar, Edit, Mail, Trash, User } from 'lucide-react';
import { useState } from 'react';

// Extended TeamMember type that includes calculated properties
interface ExtendedTeamMember extends TeamMember {
  completionRate: number;
  taskCount: number;
  predominantStatus?: TaskStatus;
}

interface MemberDetailsProps {
  member: ExtendedTeamMember | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: () => void;
}

const MemberDetails: React.FC<MemberDetailsProps> = ({
  member,
  isOpen,
  onOpenChange,
  onEdit
}) => {
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
  const { tasks } = useTaskStore();
  const { deleteMember } = useMemberStore();

  if (!member) return null;

  // Get tasks assigned to this member
  const memberTasks = tasks.filter(task => task.assignedTo === member.email);
  const completedTasks = memberTasks.filter(task => task.status === 'completed');
  const inProgressTasks = memberTasks.filter(task => task.status === 'in-progress');
  const todoTasks = memberTasks.filter(task => task.status === 'todo');

  const handleDeleteMember = () => {
    deleteMember(member.id);
    setIsDeleteAlertOpen(false);
    onOpenChange(false);
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[600px] max-w-[95vw] p-0 overflow-hidden flex flex-col max-h-[90vh]">
          <DialogHeader className="px-6 pt-6 pb-3 border-b">
            <DialogTitle className="text-lg">Team Member Details</DialogTitle>
          </DialogHeader>

          <div className="px-6 py-4 overflow-y-auto flex-1">
            {/* Header with avatar and main info */}
            <div className="flex items-start gap-3 md:gap-4 mb-4">
              <Avatar className="h-16 w-16 md:h-20 md:w-20">
                <AvatarImage src={member.avatar} alt={member.name} />
                <AvatarFallback className="text-base md:text-xl">{member.initials}</AvatarFallback>
              </Avatar>

              <div className="flex-1">
                <h2 className="text-lg md:text-xl font-semibold">{member.name}</h2>
                <div className="flex flex-col xs:flex-row xs:items-center gap-1 xs:gap-2 mt-1">
                  <Badge variant="outline" className="text-xs w-fit">{member.role}</Badge>
                  <span className="text-xs md:text-sm text-muted-foreground">
                    Member since {format(new Date(member.createdAt), 'MMM d, yyyy')}
                  </span>
                </div>

                <div className="flex items-center gap-2 mt-2 text-muted-foreground">
                  <Mail className="h-4 w-4" />
                  <a href={`mailto:${member.email}`} className="text-sm hover:underline">
                    {member.email}
                  </a>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 xs:grid-cols-3 gap-3 md:gap-4 mb-4">
              <div className="bg-muted/30 rounded-lg p-3 md:p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-medium">Assigned Tasks</h3>
                </div>
                <p className="text-xl md:text-2xl font-bold">{memberTasks.length}</p>
                <div className="text-xs text-muted-foreground">
                  <span className="inline-block w-full">
                    {todoTasks.length} todo · {inProgressTasks.length} in progress
                  </span>
                </div>
              </div>

              <div className="bg-muted/30 rounded-lg p-3 md:p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <BarChart className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-medium">Completion Rate</h3>
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-xl md:text-2xl font-bold">{member.completionRate}%</p>
                </div>
                <TaskProgress
                  status={member.predominantStatus || 'todo'} 
                  className="mt-1"
                />
              </div>

              <div className="bg-muted/30 rounded-lg p-3 md:p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-medium">Recent Activity</h3>
                </div>
                <p className="text-xl md:text-2xl font-bold">
                  {completedTasks.length}
                </p>
                <div className="text-xs text-muted-foreground">
                  Completed tasks
                </div>
              </div>
            </div>

            {/* Recent Tasks */}
            <div className="space-y-2 md:space-y-3">
              <h3 className="text-sm font-medium">Recent Tasks</h3>

              {memberTasks.length > 0 ? (
                <div className="space-y-2">
                  {memberTasks.slice(0, 3).map(task => (
                    <div key={task.id} className="flex items-center justify-between p-3 border rounded-md">
                      <div>
                        <h4 className="text-sm font-medium">{task.title}</h4>
                        <span className="text-xs text-muted-foreground">
                          {task.dueDate && format(new Date(task.dueDate), 'MMM d, yyyy')}
                        </span>
                      </div>
                      <Badge
                        variant={task.status === 'completed' ? 'default' : 'outline'}
                        className="capitalize text-xs h-5"
                      >
                        {task.status.replace('-', ' ')}
                      </Badge>
                    </div>
                  ))}

                  {memberTasks.length > 3 && (
                    <Button variant="link" className="text-sm w-full h-8">
                      View all {memberTasks.length} tasks
                    </Button>
                  )}
                </div>
              ) : (
                <div className="text-center p-4 border border-dashed rounded-md">
                  <p className="text-sm text-muted-foreground">No tasks assigned to this member</p>
                </div>
              )}
            </div>
          </div>

          <div className="px-6 py-4 border-t mt-auto">
            <div className="flex justify-between gap-2">
              <Button 
                variant="destructive" 
                onClick={() => setIsDeleteAlertOpen(true)}
                className="h-8 text-xs"
              >
                <Trash className="h-4 w-4 mr-2" />
                Delete Member
              </Button>
              <Button 
                variant="outline" 
                onClick={onEdit}
                className="h-8 text-xs"
              >
                <Edit className="h-4 w-4 mr-2" />
                Edit Member
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
        <AlertDialogContent className="max-w-[450px] p-5 rounded-xl border-none">
          <AlertDialogHeader className="space-y-3">
            <AlertDialogTitle className="text-xl font-semibold">Delete Team Member</AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-muted-foreground">
              Are you sure you want to delete this team member? This action cannot be undone
              and all associated data will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex gap-2 mt-5">
            <AlertDialogCancel className="rounded-lg border-none bg-muted/60 hover:bg-muted h-10">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteMember} 
              className="rounded-lg bg-destructive text-destructive-foreground hover:bg-destructive/90 h-10"
            >
              Delete Member
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default MemberDetails; 