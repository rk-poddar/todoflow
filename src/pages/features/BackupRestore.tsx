import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import PageTransition from '@/components/ui/PageTransition';
import { useToast } from '@/hooks/use-toast';
import { TeamMember, useMemberStore } from '@/store/memberStore';
import { Project, useProjectStore } from '@/store/projectStore';
import { Task, useTaskStore } from '@/store/taskStore';
import { format as formatDate } from 'date-fns';
import JSZip from 'jszip';
import { Download, Upload } from 'lucide-react';

const BackupRestore = () => {
  const { tasks, setTasks } = useTaskStore();
  const { members, setMembers } = useMemberStore();
  const { projects, setProjects } = useProjectStore();
  const { toast } = useToast();

  // Function to play notification sound using Web Audio API
  const playNotificationSound = (type: 'success' | 'error') => {
    try {
      const audioContext = new (window.AudioContext || ((window as unknown) as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      // Configure sound based on type
      if (type === 'success') {
        oscillator.frequency.setValueAtTime(880, audioContext.currentTime); // A5 note
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
      } else {
        oscillator.frequency.setValueAtTime(220, audioContext.currentTime); // A3 note
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
      }

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
    } catch (error) {
      console.error('Error playing notification sound:', error);
    }
  };

  const handleExport = (format: 'json' | 'csv') => {
    if (format === 'json') {
      const data = {
        tasks,
        members,
        projects,
        exportDate: new Date().toISOString(),
        version: '1.0.1'
      };

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `todoflow-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } else {
      // CSV Export
      const tasksCsv = tasks.map(task => ({
        id: task.id,
        title: task.title,
        description: task.description || '',
        status: task.status,
        priority: task.priority,
        dueDate: task.dueDate ? formatDate(new Date(task.dueDate), 'yyyy-MM-dd') : '',
        createdAt: formatDate(new Date(task.createdAt), 'yyyy-MM-dd HH:mm:ss'),
        updatedAt: formatDate(new Date(task.updatedAt), 'yyyy-MM-dd HH:mm:ss'),
        tags: task.tags.join(';'),
        assignedTo: task.assignedTo || '',
        projectId: task.projectId || '',
        position: task.position,
        completed: task.completed ? 'true' : 'false',
        focusSessions: task.focusSessions ? JSON.stringify(task.focusSessions) : ''
      }));

      const membersCsv = members.map(member => ({
        id: member.id,
        name: member.name,
        email: member.email,
        status: member.status,
        lastActive: member.lastActive,
        createdAt: member.createdAt,
        role: member.role || '',
        avatar: member.avatar || '',
        initials: member.initials || ''
      }));

      const projectsCsv = projects.map(project => ({
        id: project.id,
        name: project.name,
        description: project.description || '',
        status: project.status,
        completion: project.completion,
        startDate: project.startDate ? formatDate(new Date(project.startDate), 'yyyy-MM-dd') : '',
        endDate: project.endDate ? formatDate(new Date(project.endDate), 'yyyy-MM-dd') : '',
        createdAt: formatDate(new Date(project.createdAt), 'yyyy-MM-dd HH:mm:ss'),
        updatedAt: formatDate(new Date(project.updatedAt), 'yyyy-MM-dd HH:mm:ss'),
        teamMembers: project.teamMembers.join(';')
      }));

      // Convert to CSV strings
      const tasksCsvString = tasksCsv.length > 0 ? [
        Object.keys(tasksCsv[0]).join(','),
        ...tasksCsv.map(task => Object.values(task).map(value => 
          typeof value === 'string' && value.includes(',') ? `"${value}"` : value
        ).join(','))
      ].join('\n') : [
        'id,title,description,status,priority,dueDate,createdAt,updatedAt,tags,assignedTo,projectId,position,completed,focusSessions'
      ].join('\n');

      const membersCsvString = membersCsv.length > 0 ? [
        Object.keys(membersCsv[0]).join(','),
        ...membersCsv.map(member => Object.values(member).map(value => 
          typeof value === 'string' && value.includes(',') ? `"${value}"` : value
        ).join(','))
      ].join('\n') : [
        'id,name,email,status,lastActive,createdAt,role,avatar,initials'
      ].join('\n');

      const projectsCsvString = projectsCsv.length > 0 ? [
        Object.keys(projectsCsv[0]).join(','),
        ...projectsCsv.map(project => Object.values(project).map(value => 
          typeof value === 'string' && value.includes(',') ? `"${value}"` : value
        ).join(','))
      ].join('\n') : [
        'id,name,description,status,completion,startDate,endDate,createdAt,updatedAt,teamMembers'
      ].join('\n');

      // Create zip file with all CSVs
      const zip = new JSZip();
      zip.file('tasks.csv', tasksCsvString);
      zip.file('members.csv', membersCsvString);
      zip.file('projects.csv', projectsCsvString);

      // Generate and download the ZIP file
      zip.generateAsync({ type: 'blob' }).then(content => {
        const url = URL.createObjectURL(content);
        const a = document.createElement('a');
        a.href = url;
        a.download = `todoflow-backup-${new Date().toISOString().split('T')[0]}.zip`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }).catch(error => {
        console.error('Error creating ZIP file:', error);
        toast({
          title: "Error",
          description: "Failed to create backup file",
          variant: "destructive",
        });
      });
    }
    
    toast({
      title: "Success",
      description: `Backup exported successfully in ${format.toUpperCase()} format`,
    });
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    console.log('Import started with file:', file?.name, file?.type);
    
    if (!file) {
      console.log('No file selected');
      return;
    }

    if (file.name.endsWith('.zip')) {
      console.log('Processing ZIP file');
      // CSV Import
      const zip = new JSZip();
      zip.loadAsync(file).then(zip => {
        console.log('ZIP file loaded');
        const tasksFile = zip.file('tasks.csv');
        const membersFile = zip.file('members.csv');
        const projectsFile = zip.file('projects.csv');

        if (!tasksFile || !membersFile || !projectsFile) {
          console.error('Missing required CSV files in ZIP');
          playNotificationSound('error');
          toast({
            title: "Error",
            description: "Invalid backup file: Missing required CSV files",
            variant: "destructive",
          });
          return;
        }

        console.log('Found all required CSV files');
        // Parse CSV files
        const parseCSV = (content: string) => {
          const lines = content.split('\n').filter(line => line.trim()); // Remove empty lines
          const headers = lines[0].split(',').map(h => h.trim());
          return lines.slice(1).map(line => {
            // Handle quoted values properly
            const values: string[] = [];
            let currentValue = '';
            let insideQuotes = false;
            
            for (let i = 0; i < line.length; i++) {
              const char = line[i];
              
              if (char === '"' && (i === 0 || line[i-1] !== '\\')) {
                insideQuotes = !insideQuotes;
              } else if (char === ',' && !insideQuotes) {
                values.push(currentValue.trim());
                currentValue = '';
              } else {
                currentValue += char;
              }
            }
            
            // Add the last value
            values.push(currentValue.trim());
            
            // Remove quotes from values if present
            const processedValues = values.map(value => 
              value.startsWith('"') && value.endsWith('"') ? value.slice(1, -1) : value
            );
            
            return headers.reduce((obj, header, index) => {
              obj[header] = index < processedValues.length ? processedValues[index] : '';
              return obj;
            }, {} as Record<string, string>);
          });
        };

        Promise.all([
          tasksFile.async('text'),
          membersFile.async('text'),
          projectsFile.async('text')
        ]).then(([tasksContent, membersContent, projectsContent]) => {
          try {
            const tasksData = parseCSV(tasksContent);
            const membersData = parseCSV(membersContent);
            const projectsData = parseCSV(projectsContent);

            // Convert CSV data to proper format
            const tasks = tasksData.map(task => {
              let focusSessions;
              try {
                focusSessions = task.focusSessions ? JSON.parse(task.focusSessions) : [];
              } catch (e) {
                // If parsing fails, create empty focus sessions 
                focusSessions = Array(parseInt(task.focusSessions) || 0).fill(null).map(() => ({
                  id: crypto.randomUUID(),
                  startTime: new Date(),
                  endTime: new Date(),
                  duration: 0,
                  completed: false
                }));
              }
              
              return {
                id: task.id,
                title: task.title,
                description: task.description || undefined,
                status: task.status as 'todo' | 'in-progress' | 'completed',
                priority: task.priority as 'low' | 'medium' | 'high',
                tags: task.tags ? task.tags.split(';') : [],
                dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
                createdAt: new Date(task.createdAt),
                updatedAt: new Date(task.updatedAt),
                position: parseInt(task.position) || 0,
                assignedTo: task.assignedTo || undefined,
                projectId: task.projectId || undefined,
                completed: task.completed === 'true',
                focusSessions
              };
            });

            const members = membersData.map(member => ({
              id: member.id,
              name: member.name,
              email: member.email,
              status: member.status as 'active' | 'inactive',
              lastActive: member.lastActive,
              createdAt: member.createdAt,
              role: member.role || undefined,
              avatar: member.avatar || undefined,
              initials: member.initials || undefined
            }));

            const projects = projectsData.map(project => ({
              id: project.id,
              name: project.name,
              description: project.description || undefined,
              status: project.status as 'Todo' | 'In Progress' | 'Completed',
              completion: parseInt(project.completion) || 0,
              startDate: project.startDate ? new Date(project.startDate) : undefined,
              endDate: project.endDate ? new Date(project.endDate) : undefined,
              createdAt: new Date(project.createdAt),
              updatedAt: new Date(project.updatedAt),
              teamMembers: project.teamMembers ? project.teamMembers.split(';') : []
            }));

            // Validate data before setting
            if (!validateImportData(tasks, members, projects)) {
              throw new Error("Validation failed: Invalid data format");
            }

            // Restore all data
            setTasks(tasks as Task[]);
            setMembers(members as TeamMember[]);
            setProjects(projects as Project[]);

            // Reset the input
            event.target.value = '';
            
            // Play success sound and show toast
            playNotificationSound('success');
            toast({
              title: "Success",
              description: "All data restored successfully",
            });
          } catch (error) {
            console.error('Error parsing CSV data:', error);
            // Play error sound and show toast
            playNotificationSound('error');
            toast({
              title: "Error",
              description: "Failed to parse CSV data: Invalid format",
              variant: "destructive",
            });
          }
        }).catch(error => {
          console.error('Error reading ZIP files:', error);
          // Play error sound and show toast
          playNotificationSound('error');
          toast({
            title: "Error",
            description: "Failed to read backup files",
            variant: "destructive",
          });
        });
      }).catch(error => {
        console.error('Error processing ZIP file:', error);
        playNotificationSound('error');
        toast({
          title: "Error",
          description: "Failed to process backup file",
          variant: "destructive",
        });
      });
    } else if (file.name.endsWith('.json')) {
      console.log('Processing JSON file');
      // JSON Import
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const result = e.target?.result;
          if (typeof result !== 'string') {
            throw new Error('Invalid file content');
          }

          const data = JSON.parse(result);
          console.log('Parsed JSON data:', data);

          // Basic validation
          if (!data.tasks || !data.members || !data.projects) {
            throw new Error('Invalid backup file: Missing required data');
          }

          // Validate data before setting
          if (!validateImportData(data.tasks, data.members, data.projects)) {
            throw new Error("Validation failed: Invalid data format");
          }

          // Convert date strings to Date objects
          const tasks = data.tasks.map((task: Task) => ({
            ...task,
            dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
            createdAt: new Date(task.createdAt),
            updatedAt: new Date(task.updatedAt),
            // Ensure each task has required properties
            status: task.status || 'todo',
            priority: task.priority || 'medium',
            tags: task.tags || [],
            position: task.position || 0,
            completed: !!task.completed
          }));

          const members = data.members.map((member: TeamMember) => ({
            ...member,
            // Ensure members have required properties
            status: member.status || 'active',
            lastActive: member.lastActive || new Date().toISOString(),
            createdAt: member.createdAt || new Date().toISOString()
          }));

          const projects = data.projects.map((project: Project) => ({
            ...project,
            startDate: project.startDate ? new Date(project.startDate) : undefined,
            endDate: project.endDate ? new Date(project.endDate) : undefined,
            createdAt: new Date(project.createdAt),
            updatedAt: new Date(project.updatedAt),
            // Ensure projects have required properties
            status: project.status || 'Todo',
            completion: project.completion || 0,
            teamMembers: project.teamMembers || []
          }));

          // Set the data
          setTasks(tasks);
          setMembers(members);
          setProjects(projects);

          // Reset the input
          event.target.value = '';
          
          // Play success sound and show toast
          playNotificationSound('success');
          toast({
            title: "Success",
            description: "All data restored successfully",
          });
        } catch (error) {
          console.error('Error importing backup:', error);
          // Play error sound and show toast
          playNotificationSound('error');
          toast({
            title: "Error",
            description: "Failed to import backup: Invalid file format",
            variant: "destructive",
          });
        }
      };
      reader.readAsText(file);
    } else {
      // Play error sound and show toast
      playNotificationSound('error');
      toast({
        title: "Error",
        description: "Unsupported file format. Please use .json or .zip (for CSV) files.",
        variant: "destructive",
      });
    }
  };

  // Helper function to validate imported data
  const validateImportData = (tasks: Task[], members: TeamMember[], projects: Project[]): boolean => {
    try {
      // Check if tasks have required properties
      const isValidTask = (task: Task): boolean => {
        return typeof task.id === 'string' &&
          typeof task.title === 'string' &&
          ['todo', 'in-progress', 'completed'].includes(task.status) &&
          ['low', 'medium', 'high'].includes(task.priority) &&
          Array.isArray(task.tags) &&
          typeof task.position === 'number';
      };

      // Check if members have required properties
      const isValidMember = (member: TeamMember): boolean => {
        return typeof member.id === 'string' &&
          typeof member.name === 'string' &&
          typeof member.email === 'string' &&
          ['active', 'inactive'].includes(member.status) &&
          typeof member.lastActive === 'string' &&
          typeof member.createdAt === 'string';
      };

      // Check if projects have required properties
      const isValidProject = (project: Project): boolean => {
        return typeof project.id === 'string' &&
          typeof project.name === 'string' &&
          ['Todo', 'In Progress', 'Completed'].includes(project.status) &&
          typeof project.completion === 'number' &&
          Array.isArray(project.teamMembers);
      };

      // Validate a sample of items (first 5 or all if less)
      const taskSample = tasks.slice(0, Math.min(5, tasks.length));
      const memberSample = members.slice(0, Math.min(5, members.length));
      const projectSample = projects.slice(0, Math.min(5, projects.length));

      return (tasks.length === 0 || taskSample.every(isValidTask)) &&
        (members.length === 0 || memberSample.every(isValidMember)) &&
        (projects.length === 0 || projectSample.every(isValidProject));
    } catch (error) {
      console.error('Validation error:', error);
      return false;
    }
  };

  return (
    <PageTransition>
      <div className="page-container py-4 px-2 xs:px-3 md:py-6 md:px-6">
      <div className="flex flex-col gap-3 md:gap-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Backup & Restore</h1>
            <p className="text-muted-foreground mt-2">
              Export your data for safekeeping or import from a backup file
            </p>
          </div>
          </div>

          {/* File Format Information */}
          <Card>
            <CardHeader>
              <CardTitle>File Format Requirements</CardTitle>
              <CardDescription>
                Learn about supported file formats and data structure requirements
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-medium">Supported Formats</h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">JSON Format</h4>
                    <p className="text-sm text-muted-foreground">
                      A single JSON file containing all your data (tasks, members, and projects)
                    </p>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">CSV Format</h4>
                    <p className="text-sm text-muted-foreground">
                      A ZIP file containing three CSV files: tasks.csv, members.csv, and projects.csv
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-medium">CSV File Requirements</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-sm">tasks.csv</h4>
                    <p className="text-sm text-muted-foreground">Required columns:</p>
                    <ul className="text-sm text-muted-foreground list-disc list-inside mt-1">
                      <li>id, title, description, status, priority, dueDate, createdAt, updatedAt, tags, assignedTo, position, focusSessions</li>
                      <li>status must be: todo, in-progress, or completed</li>
                      <li>priority must be: low, medium, or high</li>
                      <li>tags should be semicolon-separated (e.g., "tag1;tag2;tag3")</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-medium text-sm">members.csv</h4>
                    <p className="text-sm text-muted-foreground">Required columns:</p>
                    <ul className="text-sm text-muted-foreground list-disc list-inside mt-1">
                      <li>id, name, email, status, lastActive, createdAt</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-medium text-sm">projects.csv</h4>
                    <p className="text-sm text-muted-foreground">Required columns:</p>
                    <ul className="text-sm text-muted-foreground list-disc list-inside mt-1">
                      <li>id, name, description, status, completion, startDate, endDate, createdAt, updatedAt, teamMembers</li>
                      <li>status must be: Todo, In Progress, or Completed</li>
                      <li>teamMembers should be semicolon-separated member IDs</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-medium">Date Format Requirements</h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Dates without time</h4>
                    <p className="text-sm text-muted-foreground">
                      Format: yyyy-MM-dd<br />
                      Example: 2024-03-20
                    </p>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Timestamps</h4>
                    <p className="text-sm text-muted-foreground">
                      Format: yyyy-MM-dd HH:mm:ss<br />
                      Example: 2024-03-20 14:30:00
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-medium">Important Notes</h3>
                <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                  <li>Fields containing commas should be wrapped in quotes</li>
                  <li>Importing a backup will replace all current data</li>
                  <li>Make sure all required fields are present in your CSV files</li>
                  <li>Values in multi-value fields (tags, teamMembers) should be semicolon-separated</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Existing Export/Import Cards */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Export Data</CardTitle>
                <CardDescription>
                  Download your data in JSON or CSV format
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-4">
                  <Button onClick={() => handleExport('json')} className="w-full">
                    <Download className="mr-2 h-4 w-4" />
                    Export as JSON
                  </Button>
                  <Button onClick={() => handleExport('csv')} className="w-full">
                    <Download className="mr-2 h-4 w-4" />
                    Export as CSV
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Import Data</CardTitle>
                <CardDescription>
                  Restore your data from a backup file
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <input
                    type="file"
                    accept=".json,.zip"
                    onChange={handleImport}
                    className="hidden"
                    id="backup-file"
                  />
                  <label
                    htmlFor="backup-file"
                    className="flex-1 cursor-pointer"
                  >
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={(e) => {
                        e.preventDefault();
                        document.getElementById('backup-file')?.click();
                      }}
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      Choose Backup File
                    </Button>
                  </label>
                </div>
                <p className="text-sm text-muted-foreground">
                  Supported formats: JSON (.json) or CSV (.zip)
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default BackupRestore; 