// Auth debugging utilities
import authService from './authService';

export const debugAuth = () => {
  if (typeof window === 'undefined') {
    console.log('Not in browser environment');
    return;
  }

  console.group('🔍 Auth Debug Info');
  
  const accessToken = localStorage.getItem('accessToken');
  const refreshToken = localStorage.getItem('refreshToken');
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  console.log('📦 LocalStorage:');
  console.log('  - Access Token:', accessToken ? `${accessToken.substring(0, 20)}...` : 'MISSING');
  console.log('  - Refresh Token:', refreshToken ? `${refreshToken.substring(0, 20)}...` : 'MISSING');
  console.log('  - User:', user);

  console.log('\n👤 User Info:');
  if (user) {
    console.log('  - Name:', user.name);
    console.log('  - Email:', user.email);
    console.log('  - Role:', user.role);
    console.log('  - Active:', user.isActive);
  } else {
    console.log('  - No user found');
  }

  console.log('\n🔐 Auth Status:');
  const authStatus = authService.checkAuth();
  console.log('  - Is Authenticated:', authStatus.isAuthenticated);
  console.log('  - Has Token:', authStatus.hasToken);
  console.log('  - Has User:', !!authStatus.user);

  console.log('\n⚠️ Common Issues:');
  if (!accessToken) {
    console.log('  ❌ No access token - User needs to log in');
  }
  if (!user) {
    console.log('  ❌ No user data - User needs to log in');
  }
  if (user && user.role !== 'admin') {
    console.log(`  ⚠️ User role is "${user.role}" - Admin endpoints require "admin" role`);
  }
  if (user && !user.isActive) {
    console.log('  ❌ User account is inactive');
  }

  console.groupEnd();

  return {
    hasToken: !!accessToken,
    hasUser: !!user,
    isAdmin: user?.role === 'admin',
    isActive: user?.isActive,
    canAccessAdminEndpoints: !!accessToken && user?.role === 'admin' && user?.isActive
  };
};

// Make it available globally for easy debugging
if (typeof window !== 'undefined') {
  (window as any).debugAuth = debugAuth;
}

export default debugAuth;
