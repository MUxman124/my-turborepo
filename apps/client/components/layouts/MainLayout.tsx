'use client'

import { useAuth } from '@/context/AuthContext'
import ProtectedRoute from '../auth/ProtectedRoutes'
import { Suspense, lazy } from 'react'
import LoadingSpinner from '@/components/ui/LoadingSpinner'

// Lazy load components
const AdminSidebar = lazy(() => import('@/components/admin/Sidebar'))
const UserSidebar = lazy(() => import('@/components/user/Sidebar'))
const AdminHeader = lazy(() => import('@/components/admin/Header'))

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()

  // Determine if user is admin/PM/team lead or regular user for sidebar
  const isAdminOrPMOrTeamLead = user?.role === 'admin' || user?.role === 'project_manager' || user?.role === 'team_lead';
  const SidebarComponent = isAdminOrPMOrTeamLead ? AdminSidebar : UserSidebar;
  const HeaderComponent = AdminHeader; // Show header for all authenticated users

  return (
    <ProtectedRoute allowedRoles={['admin', 'project_manager', 'team_lead', 'developer']}>
      <div className="flex h-screen bg-gray-50">
        {/* Mobile sidebar backdrop */}
        <div className="fixed inset-0 z-40 lg:hidden" id="sidebar-backdrop" style={{ display: 'none' }}>
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75"></div>
        </div>
        
        {/* Sidebar */}
         <div className="hidden lg:flex lg:flex-shrink-0">
           <Suspense fallback={<LoadingSpinner size="sm" />}>
             <SidebarComponent user={user} />
           </Suspense>
         </div>
         
         {/* Mobile sidebar */}
         <div className="fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform -translate-x-full transition-transform duration-300 ease-in-out lg:hidden" id="mobile-sidebar">
           <Suspense fallback={<LoadingSpinner size="sm" />}>
             <SidebarComponent user={user} />
           </Suspense>
         </div>
         
         {/* Main content */}
         <div className="flex-1 flex flex-col min-w-0">
           <Suspense fallback={<LoadingSpinner size="sm" />}>
             <HeaderComponent />
           </Suspense>
          <main className="flex-1 overflow-auto p-4 sm:p-6">
            <div className="max-w-7xl mx-auto">
              {children}
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  )
}