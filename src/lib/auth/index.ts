import { useUser } from '@clerk/nextjs';
import { User } from '@/types';

// Map Clerk user to our application user type
export const useAppUser = () => {
  const { user, isSignedIn, isLoaded } = useUser();
  
  if (!isLoaded || !isSignedIn) {
    return {
      user: null,
      isSignedIn: false,
      isLoaded,
      hasRole: () => false,
      isInDepartment: () => false
    };
  }

  // Extract role from user's public metadata (this would be set when user is created)
  const role = user.publicMetadata.role as User['role'] || 'employee';
  const departmentId = user.publicMetadata.departmentId as string || undefined;

  const appUser: User = {
    id: user.id,
    email: user.primaryEmailAddress?.emailAddress || '',
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    role,
    departmentId,
    isActive: true,
    lastLogin: new Date(user.lastSignInAt || Date.now()),
    createdAt: new Date(user.createdAt || Date.now()),
  };

  // Helper functions for role-based access
  const hasRole = (requiredRole: User['role']) => {
    const roleHierarchy: User['role'][] = ['employee', 'manager', 'procurement', 'admin'];
    const requiredIndex = roleHierarchy.indexOf(requiredRole);
    const userIndex = roleHierarchy.indexOf(role);
    return userIndex >= requiredIndex;
  };

  const isInDepartment = (deptId: string) => {
    return departmentId === deptId;
  };

  return {
    user: appUser,
    isSignedIn,
    isLoaded,
    hasRole,
    isInDepartment
  };
};

// Role-based access control
export const withRoleProtection = (requiredRole: User['role']) => {
  return (WrappedComponent: React.ComponentType<any>) => {
    return (props: any) => {
      const { user, hasRole, isLoaded } = useAppUser();
      
      if (!isLoaded) {
        return <div>Loading...</div>;
      }
      
      if (!user || !hasRole(requiredRole)) {
        return <div>Access denied</div>;
      }
      
      return <WrappedComponent {...props} />;
    };
  };
};