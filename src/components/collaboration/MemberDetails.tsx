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
import { useTaskStore } from '@/store/taskStore';
import { format } from 'date-fns';
import { BarChart, Calendar, Edit, Mail, Trash, User } from 'lucide-react';
import { useState } from 'react';

interface MemberDetailsProps {
  member: TeamMember | null;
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
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Team Member Details</DialogTitle>
          </DialogHeader>

          <div className="grid gap-6 py-4">
            {/* Header with avatar and main info */}
            <div className="flex items-start gap-4">
              <Avatar className="h-20 w-20">
                <AvatarImage src={member.avatar} alt={member.name} />
                <AvatarFallback className="text-xl">{member.initials}</AvatarFallback>
              </Avatar>

              <div className="flex-1">
                <h2 className="text-xl font-semibold">{member.name}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline">{member.role}</Badge>
                  <span className="text-sm text-muted-foreground">
                    Member since {format(new Date(member.createdAt), 'MMM d, yyyy')}
                  </span>
                </div>

                <div className="flex items-center gap-2 mt-3 text-muted-foreground">
                  <Mail className="h-4 w-4" />
                  <a href={`mailto:${member.email}`} className="text-sm hover:underline">
                    {member.email}
                  </a>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-muted/30 rounded-lg p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-primary" />
                  <h3 className="font-medium">Assigned Tasks</h3>
                </div>
                <p className="text-2xl font-bold">{memberTasks.length}</p>
                <div className="text-sm text-muted-foreground">
                  <span className="inline-block w-full">
                    {todoTasks.length} to do · {inProgressTasks.length} in progress
                  </span>
                </div>
              </div>

              <div className="bg-muted/30 rounded-lg p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <BarChart className="h-4 w-4 text-primary" />
                  <h3 className="font-medium">Completion Rate</h3>
                </div>
                <p className="text-2xl font-bold">{member.completionRate}%</p>
                <TaskProgress
                  status={member.completionRate >= 100 ? 'completed' : member.completionRate > 0 ? 'in-progress' : 'todo'} 
                  className="mt-1"
                />
              </div>

              <div className="bg-muted/30 rounded-lg p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  <h3 className="font-medium">Recent Activity</h3>
                </div>
                <p className="text-2xl font-bold">
                  {completedTasks.length}
                </p>
                <div className="text-sm text-muted-foreground">
                  Completed tasks
                </div>
              </div>
            </div>

            {/* Recent Tasks */}
            <div className="space-y-3">
              <h3 className="font-medium">Recent Tasks</h3>

              {memberTasks.length > 0 ? (
                <div className="space-y-2">
                  {memberTasks.slice(0, 3).map(task => (
                    <div key={task.id} className="flex items-center justify-between p-3 border rounded-md">
                      <div>
                        <h4 className="font-medium">{task.title}</h4>
                        <span className="text-sm text-muted-foreground">
                          {task.dueDate && format(new Date(task.dueDate), 'MMM d, yyyy')}
                        </span>
                      </div>
                      <Badge
                        variant={task.status === 'completed' ? 'default' : 'outline'}
                        className="capitalize"
                      >
                        {task.status.replace('-', ' ')}
                      </Badge>
                    </div>
                  ))}

                  {memberTasks.length > 3 && (
                    <Button variant="link" className="text-sm w-full">
                      View all {memberTasks.length} tasks
                    </Button>
                  )}
                </div>
              ) : (
                <div className="text-center p-4 border border-dashed rounded-md">
                  <p className="text-muted-foreground">No tasks assigned to this member</p>
                </div>
              )}
            </div>
          </div>

          <DialogFooter className="flex justify-between gap-2 sm:justify-between">
            <Button variant="destructive" onClick={() => setIsDeleteAlertOpen(true)}>
              <Trash className="h-4 w-4 mr-2" />
              Delete Member
            </Button>
            <Button variant="outline" onClick={onEdit}>
              <Edit className="h-4 w-4 mr-2" />
              Edit Member
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Team Member</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this team member? This action cannot be undone
              and all associated data will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteMember} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default MemberDetails; 