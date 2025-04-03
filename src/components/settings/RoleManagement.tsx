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
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { useToast } from '@/hooks/use-toast';
import { useOrganization, useUser } from '@clerk/clerk-react';
import type { OrganizationMembershipResource } from '@clerk/types';
import { Plus } from 'lucide-react';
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
const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  'org:admin': [
    'org:role:manage',
    'org:settings:manage',
    'org:focus_mode:use',
    'org:data:import',
    'org:data:export',
    'org:analytics:view',
    'org:member:view',
    'org:member:delete',
    'org:member:edit',
    'org:member:create',
    'org:project:delete',
    'org:project:edit',
    'org:project:create',
    'org:task:view',
    'org:task:assign',
    'org:task:delete',
    'org:task:edit',
    'org:task:create'
  ],
  'org:manager': [
    'org:task:create',
    'org:member:create',
    'org:project:create',
    'org:task:edit',
    'org:focus_mode:use',
    'org:settings:manage',
    'org:member:view',
    'org:analytics:view',
    'org:project:delete',
    'org:task:view',
    'org:task:delete',
    'org:member:edit',
    'org:project:edit'
  ],
  'org:member': [
    'org:task:create',
    'org:task:edit',
    'org:task:view',
    'org:task:delete',
    'org:task:assign',
    'org:settings:manage',
    'org:focus_mode:use'
  ]
};

export default function RoleManagement() {
  const [isAddRoleOpen, setIsAddRoleOpen] = useState(false);
  const [isEditRoleOpen, setIsEditRoleOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const { user } = useUser();
  const { organization } = useOrganization();
  const { toast } = useToast();

  const form = useForm<RoleFormValues>({
    defaultValues: {
      name: '',
      description: '',
      permissions: []
    }
  });

  // Get current user's role from Clerk
  const userRole = user?.organizationMemberships?.[0]?.role || 'guest';
  
  // Get permissions for current role
  const userPermissions = ROLE_PERMISSIONS[userRole] || ROLE_PERMISSIONS['guest'];
  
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
  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'org:admin':
        return 'Admin';
      case 'org:manager':
        return 'Manager';
      case 'org:member':
        return 'Member';
      default:
        return null;
    }
  };

  const onSubmit = (values: RoleFormValues) => {
    try {
      if (selectedRole) {
        // Update existing role
        // Implementation needed
        toast({
          title: 'Role updated',
          description: `The role "${values.name}" has been updated successfully.`,
        });
        setIsEditRoleOpen(false);
      } else {
        // Add new role
        // Implementation needed
        toast({
          title: 'Role created',
          description: `The role "${values.name}" has been created successfully.`,
        });
        setIsAddRoleOpen(false);
      }
      form.reset();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'There was an error processing your request.',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Role & Permissions</h2>
          <p className="text-muted-foreground">
            View your role and associated permissions
          </p>
        </div>
        {isAdmin && (
          <Button onClick={() => setIsAddRoleOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Role
          </Button>
        )}
      </div>

      {/* Current User Role Info */}
      <Card>
        <CardHeader>
          <CardTitle>Your Role: {getRoleLabel(userRole)}</CardTitle>
          <CardDescription>
            {getRoleDescription(userRole)}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            {AVAILABLE_PERMISSIONS.map((permission) => (
              <div
                key={permission.value}
                className="flex items-center space-x-2"
              >
                <Checkbox
                  checked={userPermissions.includes(permission.value)}
                  disabled
                />
                <span className="text-sm">{permission.label}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Display Organization Members if admin */}
      {isAdmin && organization && (
        <Card>
          <CardHeader>
            <CardTitle>Organization Members</CardTitle>
            <CardDescription>
              View all members and their roles
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between border-b pb-2"
                >
                  <div>
                    <p className="font-medium">
                      {member.publicUserData?.firstName} {member.publicUserData?.lastName}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {member.publicUserData?.identifier}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">
                      {getRoleLabel(member.role)}
                    </span>
                    {getRoleBadge(member.role) && (
                      <span className="bg-secondary text-xs px-2 py-1 rounded">
                        {getRoleBadge(member.role)}
                      </span>
                    )}
                  </div>
                </div>
              ))}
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
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedRole ? 'Edit Role' : 'Add New Role'}
            </DialogTitle>
            <DialogDescription>
              {selectedRole
                ? 'Edit role details and permissions'
                : 'Create a new role with specific permissions'}
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter role name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter role description"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="permissions"
                render={() => (
                  <FormItem>
                    <FormLabel>Permissions</FormLabel>
                    <div className="grid grid-cols-2 gap-2">
                      {AVAILABLE_PERMISSIONS.map((permission) => {
                        const isEditable = ROLE_PERMISSIONS[selectedRole as string]?.includes(permission.value);
                        return (
                          <FormField
                            key={permission.value}
                            control={form.control}
                            name="permissions"
                            render={({ field }) => (
                              <FormItem className={`flex items-center space-x-2 ${!isEditable ? 'opacity-50' : ''}`}>
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(permission.value)}
                                    disabled={!isEditable}
                                    onCheckedChange={(checked) => {
                                      if (!isEditable) return;
                                      const value = permission.value;
                                      const currentValues = field.value || [];
                                      const newValues = checked
                                        ? [...currentValues, value]
                                        : currentValues.filter((v) => v !== value);
                                      field.onChange(newValues);
                                    }}
                                  />
                                </FormControl>
                                <span className="text-sm">{permission.label}</span>
                              </FormItem>
                            )}
                          />
                        );
                      })}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button type="submit">
                  {selectedRole ? 'Update Role' : 'Create Role'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
} 