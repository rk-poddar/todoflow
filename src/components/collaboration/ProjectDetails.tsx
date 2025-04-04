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
    <div className="grid gap-3 xs:gap-4 md:gap-6 py-2 xs:py-3 md:py-4">
      {/* Header with main info */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-base xs:text-lg md:text-xl font-semibold">{project.name}</h2>
          <div className="flex flex-col xs:flex-row xs:items-center gap-1 xs:gap-2 mt-0.5 xs:mt-1">
            <Badge 
              variant={project.status === 'Completed' ? 'default' : 'outline'}
              className="text-[10px] xs:text-xs w-fit"
            >
              {project.status}
            </Badge>
            <span className="text-xs text-muted-foreground">
              Created {format(new Date(project.createdAt), 'MMM d, yyyy')}
            </span>
          </div>
          
          {project.description && (
            <div className="flex items-start xs:items-center gap-1 xs:gap-2 mt-2 xs:mt-3 text-muted-foreground">
              <FileText className="h-3 w-3 xs:h-4 xs:w-4 mt-0.5 xs:mt-0" />
              <p className="text-xs xs:text-sm">{project.description}</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Timeline information */}
      {(project.startDate || project.endDate) && (
        <div className="space-y-1 xs:space-y-2 border rounded-md p-2 xs:p-3 md:p-4">
          <h3 className="text-xs md:text-sm font-medium flex items-center">
            <CalendarRange className="h-3 w-3 xs:h-4 xs:w-4 mr-1 xs:mr-2" />
            Project Timeline
          </h3>
          <div className="grid grid-cols-1 gap-2 xs:gap-3 sm:grid-cols-2 mt-1 xs:mt-2">
            {project.startDate && (
              <div>
                <span className="text-[10px] xs:text-xs text-muted-foreground">Start Date</span>
                <p className="text-xs xs:text-sm font-medium">{format(new Date(project.startDate), 'PPP')}</p>
              </div>
            )}
            {project.endDate && (
              <div>
                <span className="text-[10px] xs:text-xs text-muted-foreground">End Date</span>
                <p className="text-xs xs:text-sm font-medium">{format(new Date(project.endDate), 'PPP')}</p>
              </div>
            )}
            {duration !== null && (
              <div className="sm:col-span-2">
                <span className="text-[10px] xs:text-xs text-muted-foreground">Duration</span>
                <p className="text-xs xs:text-sm font-medium">{duration} day{duration === 1 ? '' : 's'}</p>
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Stats */}
      <div className="grid grid-cols-1 gap-2 xs:gap-3 md:gap-4 xs:grid-cols-3">
        <Card className="bg-muted/30 p-2 xs:p-3 md:p-4 space-y-1 xs:space-y-2">
          <div className="flex items-center gap-1 xs:gap-2">
            <Calendar className="h-3 w-3 xs:h-4 xs:w-4 text-primary" />
            <h3 className="text-xs md:text-sm font-medium">Last Updated</h3>
          </div>
          <p className="text-sm xs:text-base md:text-lg font-bold">
            {formatDistanceToNow(new Date(project.updatedAt), { addSuffix: true })}
          </p>
        </Card>
        
        <Card className="bg-muted/30 p-2 xs:p-3 md:p-4 space-y-1 xs:space-y-2">
          <div className="flex items-center gap-1 xs:gap-2">
            <Clock className="h-3 w-3 xs:h-4 xs:w-4 text-primary" />
            <h3 className="text-xs md:text-sm font-medium">Completion Rate</h3>
          </div>
          <p className="text-sm xs:text-base md:text-lg font-bold">{project.completion}%</p>
          <TaskProgress 
            status={project.completion >= 100 ? 'completed' : project.completion > 0 ? 'in-progress' : 'todo'} 
            className="mt-0.5 xs:mt-1" 
          />
        </Card>
        
        <Card className="bg-muted/30 p-2 xs:p-3 md:p-4 space-y-1 xs:space-y-2">
          <div className="flex items-center gap-1 xs:gap-2">
            <Users className="h-3 w-3 xs:h-4 xs:w-4 text-primary" />
            <h3 className="text-xs md:text-sm font-medium">Team Size</h3>
          </div>
          <p className="text-sm xs:text-base md:text-lg font-bold">
            {assignedMembers.length}
          </p>
          <div className="text-[10px] xs:text-xs text-muted-foreground">
            Team members assigned
          </div>
        </Card>
      </div>
      
      {/* Team Members */}
      <div className="space-y-1.5 xs:space-y-2 md:space-y-3">
        <h3 className="text-xs md:text-sm font-medium">Team Members</h3>
        
        {assignedMembers.length > 0 ? (
          <div className="grid grid-cols-1 gap-1.5 xs:gap-2 sm:grid-cols-2">
            {assignedMembers.map((member) => (
              <div
                key={member.id}
                className="flex items-center p-2 xs:p-3 rounded-md border"
              >
                <Avatar className="h-6 w-6 xs:h-8 xs:w-8 mr-2 xs:mr-3">
                  <AvatarFallback className="text-[10px] xs:text-xs">{member.initials}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="text-xs xs:text-sm font-medium">{member.name}</div>
                  <div className="text-[10px] xs:text-xs text-muted-foreground">{member.role}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center p-3 xs:p-4 border border-dashed rounded-md">
            <p className="text-xs text-muted-foreground">No team members assigned to this project</p>
          </div>
        )}
      </div>
      
      <div className="flex justify-between gap-2 pt-2 xs:pt-3 md:pt-4">
        <Button 
          variant="destructive" 
          onClick={onDelete}
          className="h-7 xs:h-8 text-xs xs:text-sm"
        >
          <Trash className="h-3 w-3 xs:h-4 xs:w-4 mr-1 xs:mr-2" />
          Delete Project
        </Button>
        <Button 
          variant="outline" 
          onClick={onEdit}
          className="h-7 xs:h-8 text-xs xs:text-sm"
        >
          <Edit className="h-3 w-3 xs:h-4 xs:w-4 mr-1 xs:mr-2" />
          Edit Project
        </Button>
      </div>
    </div>
  );
} 