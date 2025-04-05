import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useOrganization, useUser } from '@clerk/clerk-react';
import type { OrganizationMembershipResource } from '@clerk/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { BadgePlus, CheckCircle, Edit, FolderPlus, Settings, Shield, Trash, UserPlus, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

const roleFormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  description: z.string().min(2, 'Description must be at least 2 characters'),
  permissions: z.array(z.string()),
});

type RoleFormValues = z.infer<typeof roleFormSchema>;

// Define permission types
export type Permission =
  | 'org:role:manage'
  | 'org:settings:manage'
  | 'org:focus_mode:use'
  | 'org:data:import'
  | 'org:data:export'
  | 'org:analytics:view'
  | 'org:member:view'
  | 'org:member:delete'
  | 'org:member:edit'
  | 'org:member:create'
  | 'org:project:delete'
  | 'org:project:edit'
  | 'org:project:create'
  | 'org:task:view'
  | 'org:task:assign'
  | 'org:task:delete'
  | 'org:task:edit'
  | 'org:task:create';

const AVAILABLE_PERMISSIONS: { value: Permission; label: string }[] = [
  { value: 'org:role:manage', label: 'Manage Roles' },
  { value: 'org:settings:manage', label: 'Manage Settings' },
  { value: 'org:focus_mode:use', label: 'Use Focus Mode' },
  { value: 'org:data:import', label: 'Import Data' },
  { value: 'org:data:export', label: 'Export Data' },
  { value: 'org:analytics:view', label: 'View Analytics' },
  { value: 'org:member:view', label: 'View Members' },
  { value: 'org:member:delete', label: 'Delete Members' },
  { value: 'org:member:edit', label: 'Edit Members' },
  { value: 'org:member:create', label: 'Create Members' },
  { value: 'org:project:delete', label: 'Delete Projects' },
  { value: 'org:project:edit', label: 'Edit Projects' },
  { value: 'org:project:create', label: 'Create Projects' },
  { value: 'org:task:view', label: 'View Tasks' },
  { value: 'org:task:assign', label: 'Assign Tasks' },
  { value: 'org:task:delete', label: 'Delete Tasks' },
  { value: 'org:task:edit', label: 'Edit Tasks' },
  { value: 'org:task:create', label: 'Create Tasks' }
];

// Define permissions for each Clerk role

export default function RoleManagement() {
  const [isAddRoleOpen, setIsAddRoleOpen] = useState(false);
  const [isEditRoleOpen, setIsEditRoleOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const { user } = useUser();
  const { organization } = useOrganization();
  const { toast } = useToast();

  const form = useForm<RoleFormValues>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: {
      name: '',
      description: '',
      permissions: []
    }
  });

  // Get current user's role from Clerk
  const userRole = user?.organizationMemberships?.[0]?.role || 'guest';
  
  // Get permissions directly from user object instead of hardcoded values
  const userPermissions = user?.organizationMemberships?.[0]?.permissions as Permission[] || [];
  
  console.log({userPermissions}, {userRole}, {user});
  
  // Check if current user is admin
  const isAdmin = userRole === 'org:admin';

  const [members, setMembers] = useState<OrganizationMembershipResource[]>([]);

  useEffect(() => {
    const loadMembers = async () => {
      if (organization) {
        try {
          const membersList = await organization.getMemberships();
          setMembers(membersList.data);
        } catch (error) {
          console.error('Error loading members:', error);
        }
      }
    };

    loadMembers();
  }, [organization]);

  // Function to get role label
  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'org:admin':
        return 'Admin';
      case 'org:manager':
        return 'Manager';
      case 'org:member':
        return 'Member';
      default:
        return role;
    }
  };

  // Function to get role description
  const getRoleDescription = (role: string) => {
    switch (role) {
      case 'org:admin':
        return 'Admin role with full access to all system functionalities';
      case 'org:manager':
        return 'Manager role with limited access to system functionalities';
      case 'org:member':
        return 'Member role with limited access to system functionalities';
      default:
        return 'No description available';
    }
  };

  // Function to get role badge

  const onSubmit = async (values: RoleFormValues) => {
    try {
      if (!organization) return;
      
      if (selectedRole) {
        // Update members with this role in the UI
        const updatedMembers = members.map(member => {
          if (member.role === selectedRole) {
            return {
              ...member,
              permissions: values.permissions
            };
          }
          return member;
        });
        
        setMembers(updatedMembers);
        
        // If current user's role was updated, also update their permissions
        if (user?.organizationMemberships?.[0]?.role === selectedRole) {
          // setUserPermissions(values.permissions);
        }
        
        // Update existing role
        toast({
          title: 'Role updated',
          description: `The role "${values.name}" has been updated with new permissions.`,
        });
        setIsEditRoleOpen(false);
      } else {
        // Add new role
        toast({
          title: 'Role created',
          description: `The role "${values.name}" has been created successfully.`,
        });
        setIsAddRoleOpen(false);
      }
      form.reset();
      
      // Note: In a production app, you would implement the actual API calls here
      // using the Clerk Admin API. For the frontend demo, we'll just simulate success.
      
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="space-y-4 xs:space-y-5 md:space-y-6">
      <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-3 xs:gap-0">
        <div>
          <h2 className="text-lg xs:text-xl md:text-2xl font-bold">Role & Permissions</h2>
          <p className="text-xs xs:text-sm text-muted-foreground">
            View your role and associated permissions
          </p>
        </div>
        {isAdmin && (
          <Button 
            onClick={() => {
              form.reset({
                name: '',
                description: '',
                permissions: []
              });
              setSelectedRole(null);
              setIsAddRoleOpen(true);
            }}
            className="w-full xs:w-auto bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-sm transition-all duration-200"
          >
            <BadgePlus className="h-4 w-4 mr-2" />
            Add Role
          </Button>
        )}
      </div>

      {/* Current User Role Info */}
      <Card className="overflow-hidden border-0 shadow-md">
        <div className="bg-gradient-to-r from-primary/20 to-primary/20 p-6 pb-8">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-white flex items-center justify-center shadow-md">
              <Shield className="h-7 w-7 light:text-primary-foreground dark:text-primary-foreground" />
            </div>
            <div className="dark:text-white light:text-primary-foreground">
              <h2 className="text-xl font-bold">
                {getRoleLabel(userRole)}
              </h2>
              <p className="dark:text-white/80 light:text-primary-foreground/80 text-sm">
            {getRoleDescription(userRole)}
              </p>
            </div>
          </div>
        </div>
        <div className="relative">
          <div className="absolute -top-5 left-6 right-6 h-10 bg-card rounded-md shadow-md flex items-center px-4">
            <h3 className="text-sm font-medium">Your Permissions</h3>
          </div>
        </div>
        <CardContent className="pt-8 p-6">
          <div className="space-y-6">
            {/* Display user permissions as tags */}
            <div className="mt-4">
              {!userPermissions.length ? (
                <div className="bg-muted/50 rounded-lg p-8 flex flex-col items-center justify-center text-center">
                  <Shield className="h-10 w-10 text-muted-foreground/50 mb-3" />
                  <h3 className="font-medium text-base">No Permissions Assigned</h3>
                  <p className="text-sm text-muted-foreground mt-1 max-w-md">
                    You currently don't have any permissions. Please contact an administrator to get access to system features.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* System Category - only show if at least one permission is enabled */}
                  {AVAILABLE_PERMISSIONS
                    .filter(p => ['org:role:manage', 'org:settings:manage', 'org:focus_mode:use', 'org:data:import', 'org:data:export', 'org:analytics:view'].includes(p.value))
                    .some(p => userPermissions.includes(p.value)) && (
                    <div className="bg-muted/50 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <Settings className="h-4 w-4 text-primary" />
                        <h3 className="font-medium text-sm">System</h3>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {AVAILABLE_PERMISSIONS
                          .filter(p => ['org:role:manage', 'org:settings:manage', 'org:focus_mode:use', 'org:data:import', 'org:data:export', 'org:analytics:view'].includes(p.value))
                          .map((permission) => {
                            const isEnabled = userPermissions.includes(permission.value);
                            if (!isEnabled) return null;
                            return (
                              <div
                                key={permission.value}
                                className="bg-primary/10 border border-primary/20 text-primary text-xs px-2 py-1 rounded-full flex items-center"
                              >
                                <CheckCircle className="h-3 w-3 mr-1" />
                                {permission.label}
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  )}
                  
                  {/* Members Category - only show if at least one permission is enabled */}
                  {AVAILABLE_PERMISSIONS
                    .filter(p => ['org:member:view', 'org:member:delete', 'org:member:edit', 'org:member:create'].includes(p.value))
                    .some(p => userPermissions.includes(p.value)) && (
                    <div className="bg-muted/50 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <Users className="h-4 w-4 text-primary" />
                        <h3 className="font-medium text-sm">Members</h3>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {AVAILABLE_PERMISSIONS
                          .filter(p => ['org:member:view', 'org:member:delete', 'org:member:edit', 'org:member:create'].includes(p.value))
                          .map((permission) => {
                            const isEnabled = userPermissions.includes(permission.value);
                            if (!isEnabled) return null;
                            return (
                              <div
                                key={permission.value}
                                className="bg-primary/10 border border-primary/20 text-primary text-xs px-2 py-1 rounded-full flex items-center"
                              >
                                <CheckCircle className="h-3 w-3 mr-1" />
                                {permission.label}
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  )}
                  
                  {/* Project Category - only show if at least one permission is enabled */}
                  {AVAILABLE_PERMISSIONS
                    .filter(p => ['org:project:delete', 'org:project:edit', 'org:project:create'].includes(p.value))
                    .some(p => userPermissions.includes(p.value)) && (
                    <div className="bg-muted/50 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <FolderPlus className="h-4 w-4 text-primary" />
                        <h3 className="font-medium text-sm">Projects</h3>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {AVAILABLE_PERMISSIONS
                          .filter(p => ['org:project:delete', 'org:project:edit', 'org:project:create'].includes(p.value))
                          .map((permission) => {
                            const isEnabled = userPermissions.includes(permission.value);
                            if (!isEnabled) return null;
                            return (
                              <div
                                key={permission.value}
                                className="bg-primary/10 border border-primary/20 text-primary text-xs px-2 py-1 rounded-full flex items-center"
                              >
                                <CheckCircle className="h-3 w-3 mr-1" />
                                {permission.label}
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  )}
                  
                  {/* Tasks Category - only show if at least one permission is enabled */}
                  {AVAILABLE_PERMISSIONS
                    .filter(p => ['org:task:view', 'org:task:assign', 'org:task:delete', 'org:task:edit', 'org:task:create'].includes(p.value))
                    .some(p => userPermissions.includes(p.value)) && (
                    <div className="bg-muted/50 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <CheckCircle className="h-4 w-4 text-primary" />
                        <h3 className="font-medium text-sm">Tasks</h3>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {AVAILABLE_PERMISSIONS
                          .filter(p => ['org:task:view', 'org:task:assign', 'org:task:delete', 'org:task:edit', 'org:task:create'].includes(p.value))
                          .map((permission) => {
                            const isEnabled = userPermissions.includes(permission.value);
                            if (!isEnabled) return null;
                            return (
              <div
                key={permission.value}
                                className="bg-primary/10 border border-primary/20 text-primary text-xs px-2 py-1 rounded-full flex items-center"
                              >
                                <CheckCircle className="h-3 w-3 mr-1" />
                                {permission.label}
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  )}
                </div>
              )}
              </div>
          </div>
        </CardContent>
      </Card>

      {/* Display Organization Members if admin */}
      {isAdmin && organization && (
        <Card>
          <CardHeader className="p-4 xs:p-5 md:p-6 pb-2 xs:pb-3">
            <div className="flex flex-col xs:flex-row items-start xs:items-center justify-between gap-3 xs:gap-0">
              <div>
                <CardTitle className="text-base xs:text-lg md:text-xl flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  Organization Members
                </CardTitle>
                <CardDescription className="text-xs xs:text-sm mt-1">
                  View all members and their assigned roles
            </CardDescription>
              </div>
              <Button variant="outline" size="sm" className="h-9 gap-1">
                <UserPlus className="h-4 w-4" />
                <span>Invite Member</span>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="px-0 pb-0 pt-0">
            <div className="rounded-md border">
              <Table>
                <TableCaption className="pb-4">A list of organization members and their roles.</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[250px]">Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead className="w-[150px]">Role</TableHead>
                    <TableHead className="w-[100px] text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {members.map((member) => {
                    const firstName = member.publicUserData?.firstName || '';
                    const lastName = member.publicUserData?.lastName || '';
                    const initials = `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
                    
                    const roleBadgeColors = {
                      'org:admin': 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
                      'org:manager': 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
                      'org:member': 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                    };
                    
                    const badgeClass = roleBadgeColors[member.role as keyof typeof roleBadgeColors] || 'bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20';
                    
                    return (
                      <TableRow key={member.id} className="hover:bg-muted/50">
                        <TableCell className="font-medium flex items-center gap-2">
                          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-sm text-primary font-medium">
                            {initials}
                          </div>
                          <span>{firstName} {lastName}</span>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                      {member.publicUserData?.identifier}
                        </TableCell>
                        <TableCell>
                          <div className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeClass}`}>
                      {getRoleLabel(member.role)}
                            <span className="ml-1 text-[10px] opacity-70">
                              ({member.permissions?.length || 0})
                    </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8"
                              onClick={() => {
                                setSelectedRole(member.role);
                                // Pre-populate form with role data
                                form.reset({
                                  name: getRoleLabel(member.role),
                                  description: getRoleDescription(member.role),
                                  permissions: member.permissions as string[] || []
                                });
                                setIsEditRoleOpen(true);
                              }}
                            >
                              <Edit className="h-4 w-4" />
                              <span className="sr-only">Edit</span>
                            </Button>
                            {member.role !== 'org:admin' && (
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 text-destructive hover:text-destructive"
                                onClick={() => {
                                  if (window.confirm(`Are you sure you want to remove ${firstName} ${lastName} from the organization?`)) {
                                    // In a real app, this would call the Clerk API
                                    toast({
                                      title: "Member removed",
                                      description: `${firstName} ${lastName} has been removed from your organization.`,
                                    });
                                    
                                    // For demo purposes, we'll just filter them out of the UI
                                    setMembers(members.filter(m => m.id !== member.id));
                                  }
                                }}
                              >
                                <Trash className="h-4 w-4" />
                                <span className="sr-only">Delete</span>
                              </Button>
                    )}
                  </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add/Edit Role Dialog */}
      <Dialog
        open={isAddRoleOpen || isEditRoleOpen}
        onOpenChange={(open) => {
          if (!open) {
            setIsAddRoleOpen(false);
            setIsEditRoleOpen(false);
            setSelectedRole(null);
            form.reset();
          }
        }}
      >
        <DialogContent className="sm:max-w-[600px] max-w-[95vw] p-0 overflow-hidden flex flex-col max-h-[90vh]">
          <DialogHeader className="px-6 pt-6 pb-3 border-b">
            <DialogTitle className="text-lg">
              {selectedRole ? 'Edit Role' : 'Add New Role'}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              {selectedRole
                ? 'Edit role details and permissions'
                : 'Create a new role with specific permissions'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="px-6 py-4 overflow-y-auto flex-1">
            <Form {...form}>
              <form id="role-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem className="space-y-1">
                      <FormLabel className="text-sm">Role Name</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="e.g., Project Manager" 
                          {...field} 
                          className="h-9 text-sm"
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem className="space-y-1">
                      <FormLabel className="text-sm">Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Brief description of this role"
                          className="resize-none h-16 text-sm"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="permissions"
                  render={() => (
                    <FormItem>
                      <div className="space-y-3">
                        <FormLabel className="text-sm">Permissions</FormLabel>
                        
                        {/* Settings Permissions */}
                        <div className="bg-muted/50 rounded-lg p-3">
                          <h3 className="font-medium text-sm mb-2 flex items-center gap-1">
                            <Settings className="h-3.5 w-3.5 text-primary" />
                            Settings
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {AVAILABLE_PERMISSIONS
                              .filter(p => ['org:settings:manage', 'org:role:manage'].includes(p.value))
                              .map((permission) => (
                                <FormField
                                  key={permission.value}
                                  control={form.control}
                                  name="permissions"
                                  render={({ field }) => {
                                    return (
                                      <FormItem
                                        key={permission.value}
                                        className="flex flex-row items-start space-x-2 space-y-0 rounded-md border p-2"
                                      >
                                        <FormControl>
                                          <Checkbox
                                            checked={field.value?.includes(permission.value)}
                                            onCheckedChange={(checked) => {
                                              return checked
                                                ? field.onChange([...field.value, permission.value])
                                                : field.onChange(
                                                    field.value?.filter(
                                                      (value) => value !== permission.value
                                                    )
                                                  )
                                            }}
                                          />
                                        </FormControl>
                                        <div className="leading-none">
                                          <FormLabel className="text-xs font-normal">
                                            {permission.label}
                                          </FormLabel>
                                        </div>
                                      </FormItem>
                                    )
                                  }}
                                />
                              ))}
                          </div>
                        </div>
                        
                        {/* Projects Permissions */}
                        <div className="bg-muted/50 rounded-lg p-3">
                          <h3 className="font-medium text-sm mb-2 flex items-center gap-1">
                            <FolderPlus className="h-3.5 w-3.5 text-primary" />
                            Projects
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {AVAILABLE_PERMISSIONS
                              .filter(p => ['org:project:delete', 'org:project:edit', 'org:project:create'].includes(p.value))
                              .map((permission) => (
                                <FormField
                                  key={permission.value}
                                  control={form.control}
                                  name="permissions"
                                  render={({ field }) => {
                                    return (
                                      <FormItem
                                        key={permission.value}
                                        className="flex flex-row items-start space-x-2 space-y-0 rounded-md border p-2"
                                      >
                                        <FormControl>
                                          <Checkbox
                                            checked={field.value?.includes(permission.value)}
                                            onCheckedChange={(checked) => {
                                              return checked
                                                ? field.onChange([...field.value, permission.value])
                                                : field.onChange(
                                                    field.value?.filter(
                                                      (value) => value !== permission.value
                                                    )
                                                  )
                                            }}
                                          />
                                        </FormControl>
                                        <div className="leading-none">
                                          <FormLabel className="text-xs font-normal">
                                            {permission.label}
                                          </FormLabel>
                                        </div>
                                      </FormItem>
                                    )
                                  }}
                                />
                              ))}
                          </div>
                        </div>
                        
                        {/* Members Permissions */}
                        <div className="bg-muted/50 rounded-lg p-3">
                          <h3 className="font-medium text-sm mb-2 flex items-center gap-1">
                            <Users className="h-3.5 w-3.5 text-primary" />
                            Members
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {AVAILABLE_PERMISSIONS
                              .filter(p => ['org:member:view', 'org:member:delete', 'org:member:edit', 'org:member:create'].includes(p.value))
                              .map((permission) => (
                                <FormField
                                  key={permission.value}
                                  control={form.control}
                                  name="permissions"
                                  render={({ field }) => {
                                    return (
                                      <FormItem
                                        key={permission.value}
                                        className="flex flex-row items-start space-x-2 space-y-0 rounded-md border p-2"
                                      >
                                        <FormControl>
                                          <Checkbox
                                            checked={field.value?.includes(permission.value)}
                                            onCheckedChange={(checked) => {
                                              return checked
                                                ? field.onChange([...field.value, permission.value])
                                                : field.onChange(
                                                    field.value?.filter(
                                                      (value) => value !== permission.value
                                                    )
                                                  )
                                            }}
                                          />
                                        </FormControl>
                                        <div className="leading-none">
                                          <FormLabel className="text-xs font-normal">
                                            {permission.label}
                                          </FormLabel>
                                        </div>
                                      </FormItem>
                                    )
                                  }}
                                />
                              ))}
                          </div>
                        </div>
                        
                        {/* Tasks Permissions */}
                        <div className="bg-muted/50 rounded-lg p-3">
                          <h3 className="font-medium text-sm mb-2 flex items-center gap-1">
                            <CheckCircle className="h-3.5 w-3.5 text-primary" />
                            Tasks
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {AVAILABLE_PERMISSIONS
                              .filter(p => ['org:task:view', 'org:task:assign', 'org:task:delete', 'org:task:edit', 'org:task:create'].includes(p.value))
                              .map((permission) => (
                                <FormField
                                  key={permission.value}
                                  control={form.control}
                                  name="permissions"
                                  render={({ field }) => {
                                    return (
                                      <FormItem
                                        key={permission.value}
                                        className="flex flex-row items-start space-x-2 space-y-0 rounded-md border p-2"
                                      >
                                        <FormControl>
                                          <Checkbox
                                            checked={field.value?.includes(permission.value)}
                                            onCheckedChange={(checked) => {
                                              return checked
                                                ? field.onChange([...field.value, permission.value])
                                                : field.onChange(
                                                    field.value?.filter(
                                                      (value) => value !== permission.value
                                                    )
                                                  )
                                            }}
                                          />
                                        </FormControl>
                                        <div className="leading-none">
                                          <FormLabel className="text-xs font-normal">
                                            {permission.label}
                                          </FormLabel>
                                        </div>
                                      </FormItem>
                                    )
                                  }}
                                />
                              ))}
                          </div>
                        </div>
                        
                        {/* Other Permissions */}
                        <div className="bg-muted/50 rounded-lg p-3">
                          <h3 className="font-medium text-sm mb-2 flex items-center gap-1">
                            <Shield className="h-3.5 w-3.5 text-primary" />
                            Other Permissions
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {AVAILABLE_PERMISSIONS
                              .filter(p => [
                                'org:focus_mode:use', 
                                'org:data:import', 
                                'org:data:export', 
                                'org:analytics:view'
                              ].includes(p.value))
                              .map((permission) => (
                                <FormField
                                  key={permission.value}
                                  control={form.control}
                                  name="permissions"
                                  render={({ field }) => {
                                    return (
                                      <FormItem
                                        key={permission.value}
                                        className="flex flex-row items-start space-x-2 space-y-0 rounded-md border p-2"
                                      >
                                        <FormControl>
                                          <Checkbox
                                            checked={field.value?.includes(permission.value)}
                                            onCheckedChange={(checked) => {
                                              return checked
                                                ? field.onChange([...field.value, permission.value])
                                                : field.onChange(
                                                    field.value?.filter(
                                                      (value) => value !== permission.value
                                                    )
                                                  )
                                            }}
                                          />
                                        </FormControl>
                                        <div className="leading-none">
                                          <FormLabel className="text-xs font-normal">
                                            {permission.label}
                                          </FormLabel>
                                        </div>
                                      </FormItem>
                                    )
                                  }}
                                />
                              ))}
                          </div>
                        </div>
                      </div>
                    </FormItem>
                  )}
                />
              </form>
            </Form>
          </div>
          
          <div className="px-6 py-4 border-t mt-auto">
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsAddRoleOpen(false);
                  setIsEditRoleOpen(false);
                  form.reset();
                }}
                className="h-8 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                form="role-form"
                className="h-8 text-xs"
              >
                {selectedRole ? 'Update Role' : 'Create Role'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
} 