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
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
        <DialogContent className="sm:max-w-[600px] max-w-[95vw] p-3 xs:p-4 md:p-6">
          <DialogHeader className="space-y-1">
            <DialogTitle className="text-base xs:text-lg">Team Member Details</DialogTitle>
          </DialogHeader>

          <div className="grid gap-3 xs:gap-4 md:gap-6 py-2 xs:py-3 md:py-4">
            {/* Header with avatar and main info */}
            <div className="flex items-start gap-2 xs:gap-3 md:gap-4">
              <Avatar className="h-14 w-14 xs:h-16 xs:w-16 md:h-20 md:w-20">
                <AvatarImage src={member.avatar} alt={member.name} />
                <AvatarFallback className="text-sm xs:text-base md:text-xl">{member.initials}</AvatarFallback>
              </Avatar>

              <div className="flex-1">
                <h2 className="text-base xs:text-lg md:text-xl font-semibold">{member.name}</h2>
                <div className="flex flex-col xs:flex-row xs:items-center gap-1 xs:gap-2 mt-0.5 xs:mt-1">
                  <Badge variant="outline" className="text-[10px] xs:text-xs w-fit">{member.role}</Badge>
                  <span className="text-xs md:text-sm text-muted-foreground">
                    Member since {format(new Date(member.createdAt), 'MMM d, yyyy')}
                  </span>
                </div>

                <div className="flex items-center gap-1 xs:gap-2 mt-2 xs:mt-3 text-muted-foreground">
                  <Mail className="h-3 w-3 xs:h-4 xs:w-4" />
                  <a href={`mailto:${member.email}`} className="text-xs md:text-sm hover:underline">
                    {member.email}
                  </a>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 xs:grid-cols-3 gap-2 xs:gap-3 md:gap-4">
              <div className="bg-muted/30 rounded-lg p-2 xs:p-3 md:p-4 space-y-1 xs:space-y-2">
                <div className="flex items-center gap-1 xs:gap-2">
                  <User className="h-3 w-3 xs:h-4 xs:w-4 text-primary" />
                  <h3 className="text-xs md:text-sm font-medium">Assigned Tasks</h3>
                </div>
                <p className="text-base xs:text-xl md:text-2xl font-bold">{memberTasks.length}</p>
                <div className="text-[10px] xs:text-xs md:text-sm text-muted-foreground">
                  <span className="inline-block w-full">
                    {todoTasks.length} to do · {inProgressTasks.length} in progress
                  </span>
                </div>
              </div>

              <div className="bg-muted/30 rounded-lg p-2 xs:p-3 md:p-4 space-y-1 xs:space-y-2">
                <div className="flex items-center gap-1 xs:gap-2">
                  <BarChart className="h-3 w-3 xs:h-4 xs:w-4 text-primary" />
                  <h3 className="text-xs md:text-sm font-medium">Completion Rate</h3>
                </div>
                <p className="text-base xs:text-xl md:text-2xl font-bold">{member.completionRate}%</p>
                <TaskProgress
                  status={member.completionRate >= 100 ? 'completed' : member.completionRate > 0 ? 'in-progress' : 'todo'} 
                  className="mt-0.5 xs:mt-1"
                />
              </div>

              <div className="bg-muted/30 rounded-lg p-2 xs:p-3 md:p-4 space-y-1 xs:space-y-2">
                <div className="flex items-center gap-1 xs:gap-2">
                  <Calendar className="h-3 w-3 xs:h-4 xs:w-4 text-primary" />
                  <h3 className="text-xs md:text-sm font-medium">Recent Activity</h3>
                </div>
                <p className="text-base xs:text-xl md:text-2xl font-bold">
                  {completedTasks.length}
                </p>
                <div className="text-[10px] xs:text-xs md:text-sm text-muted-foreground">
                  Completed tasks
                </div>
              </div>
            </div>

            {/* Recent Tasks */}
            <div className="space-y-1.5 xs:space-y-2 md:space-y-3">
              <h3 className="text-xs md:text-sm font-medium">Recent Tasks</h3>

              {memberTasks.length > 0 ? (
                <div className="space-y-1.5 xs:space-y-2">
                  {memberTasks.slice(0, 3).map(task => (
                    <div key={task.id} className="flex items-center justify-between p-2 xs:p-3 border rounded-md">
                      <div>
                        <h4 className="text-xs md:text-sm font-medium">{task.title}</h4>
                        <span className="text-[10px] xs:text-xs text-muted-foreground">
                          {task.dueDate && format(new Date(task.dueDate), 'MMM d, yyyy')}
                        </span>
                      </div>
                      <Badge
                        variant={task.status === 'completed' ? 'default' : 'outline'}
                        className="capitalize text-[10px] xs:text-xs h-5"
                      >
                        {task.status.replace('-', ' ')}
                      </Badge>
                    </div>
                  ))}

                  {memberTasks.length > 3 && (
                    <Button variant="link" className="text-xs md:text-sm w-full h-7 xs:h-8">
                      View all {memberTasks.length} tasks
                    </Button>
                  )}
                </div>
              ) : (
                <div className="text-center p-3 xs:p-4 border border-dashed rounded-md">
                  <p className="text-xs md:text-sm text-muted-foreground">No tasks assigned to this member</p>
                </div>
              )}
            </div>
          </div>

          <DialogFooter className="flex justify-between gap-2 sm:justify-between mt-2 xs:mt-3">
            <Button 
              variant="destructive" 
              onClick={() => setIsDeleteAlertOpen(true)}
              className="h-7 xs:h-8 text-xs xs:text-sm"
            >
              <Trash className="h-3 w-3 xs:h-4 xs:w-4 mr-1 xs:mr-2" />
              Delete Member
            </Button>
            <Button 
              variant="outline" 
              onClick={onEdit}
              className="h-7 xs:h-8 text-xs xs:text-sm"
            >
              <Edit className="h-3 w-3 xs:h-4 xs:w-4 mr-1 xs:mr-2" />
              Edit Member
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
        <AlertDialogContent className="max-w-[95vw] sm:max-w-[450px] p-3 xs:p-4 md:p-6">
          <AlertDialogHeader className="space-y-1">
            <AlertDialogTitle className="text-base xs:text-lg">Delete Team Member</AlertDialogTitle>
            <AlertDialogDescription className="text-xs md:text-sm">
              Are you sure you want to delete this team member? This action cannot be undone
              and all associated data will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-2 xs:mt-3">
            <AlertDialogCancel className="h-7 xs:h-8 text-xs xs:text-sm">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteMember} 
              className="bg-destructive text-destructive-foreground h-7 xs:h-8 text-xs xs:text-sm"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default MemberDetails; 