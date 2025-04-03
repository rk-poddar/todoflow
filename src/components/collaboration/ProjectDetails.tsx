import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { TaskProgress } from '@/components/ui/task-progress';
import { useMemberStore } from '@/store/memberStore';
import { Project } from '@/store/projectStore';
import { differenceInDays, format, formatDistanceToNow } from 'date-fns';
import { Calendar, CalendarRange, Clock, Edit, FileText, Trash, Users } from 'lucide-react';

interface ProjectDetailsProps {
  project: Project;
  onEdit: () => void;
  onDelete: () => void;
}

export default function ProjectDetails({
  project,
  onEdit,
  onDelete,
}: ProjectDetailsProps) {
  const { members } = useMemberStore();
  
  // Get member details for assigned team members
  const assignedMembers = members.filter(member => 
    project.teamMembers.includes(member.id)
  );

  // Calculate project duration in days if both start and end dates are available
  const duration = project.startDate && project.endDate 
    ? differenceInDays(new Date(project.endDate), new Date(project.startDate)) + 1 
    : null;

  return (
    <div className="grid gap-6 py-4">
      {/* Header with main info */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-semibold">{project.name}</h2>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant={project.status === 'Completed' ? 'default' : 'outline'}>
              {project.status}
            </Badge>
            <span className="text-sm text-muted-foreground">
              Created {format(new Date(project.createdAt), 'MMM d, yyyy')}
            </span>
          </div>
          
          {project.description && (
            <div className="flex items-center gap-2 mt-3 text-muted-foreground">
              <FileText className="h-4 w-4" />
              <p className="text-sm">{project.description}</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Timeline information */}
      {(project.startDate || project.endDate) && (
        <div className="space-y-2 border rounded-md p-4">
          <h3 className="font-medium flex items-center">
            <CalendarRange className="h-4 w-4 mr-2" />
            Project Timeline
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 mt-2">
            {project.startDate && (
              <div>
                <span className="text-sm text-muted-foreground">Start Date</span>
                <p className="font-medium">{format(new Date(project.startDate), 'PPP')}</p>
              </div>
            )}
            {project.endDate && (
              <div>
                <span className="text-sm text-muted-foreground">End Date</span>
                <p className="font-medium">{format(new Date(project.endDate), 'PPP')}</p>
              </div>
            )}
            {duration !== null && (
              <div className="sm:col-span-2">
                <span className="text-sm text-muted-foreground">Duration</span>
                <p className="font-medium">{duration} day{duration === 1 ? '' : 's'}</p>
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-muted/30 p-4 space-y-2">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-primary" />
            <h3 className="font-medium">Last Updated</h3>
          </div>
          <p className="text-lg font-bold">
            {formatDistanceToNow(new Date(project.updatedAt), { addSuffix: true })}
          </p>
        </Card>
        
        <Card className="bg-muted/30 p-4 space-y-2">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            <h3 className="font-medium">Completion Rate</h3>
          </div>
          <p className="text-lg font-bold">{project.completion}%</p>
          <TaskProgress 
            status={project.completion >= 100 ? 'completed' : project.completion > 0 ? 'in-progress' : 'todo'} 
            className="mt-1" 
          />
        </Card>
        
        <Card className="bg-muted/30 p-4 space-y-2">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" />
            <h3 className="font-medium">Team Size</h3>
          </div>
          <p className="text-lg font-bold">
            {assignedMembers.length}
          </p>
          <div className="text-sm text-muted-foreground">
            Team members assigned
          </div>
        </Card>
      </div>
      
      {/* Team Members */}
      <div className="space-y-3">
        <h3 className="font-medium">Team Members</h3>
        
        {assignedMembers.length > 0 ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {assignedMembers.map((member) => (
              <div
                key={member.id}
                className="flex items-center p-3 rounded-md border"
              >
                <Avatar className="h-8 w-8 mr-3">
                  <AvatarFallback>{member.initials}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-medium">{member.name}</div>
                  <div className="text-xs text-muted-foreground">{member.role}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center p-4 border border-dashed rounded-md">
            <p className="text-muted-foreground">No team members assigned to this project</p>
          </div>
        )}
      </div>
      
      <div className="flex justify-between gap-2 pt-4">
        <Button variant="destructive" onClick={onDelete}>
          <Trash className="h-4 w-4 mr-2" />
          Delete Project
        </Button>
        <Button variant="outline" onClick={onEdit}>
          <Edit className="h-4 w-4 mr-2" />
          Edit Project
        </Button>
      </div>
    </div>
  );
} 