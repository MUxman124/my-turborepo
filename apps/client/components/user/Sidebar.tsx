"use client"

import React, { useState } from "react";
import { Layout } from "antd";
import {
  DashboardOutlined,
  ProjectOutlined,
  CheckSquareOutlined,
  UserOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  ClockCircleOutlined,
  LogoutOutlined
} from "@ant-design/icons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const { Sider } = Layout;

export default function UserSidebar({ user }: { user: any }) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { logout } = useAuth();

  // Get selected key based on current pathname
  const getSelectedKey = () => {
    if (pathname?.includes('/dashboard')) return ['dashboard'];
    if (pathname?.includes('/tasks')) return ['tasks'];
    if (pathname?.includes('/projects')) return ['projects'];
    if (pathname?.includes('/profile')) return ['profile'];
    if (pathname?.includes('/timesheet')) return ['timesheet'];
    return ['dashboard'];
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <Sider 
      collapsible 
      collapsed={collapsed} 
      onCollapse={(value) => setCollapsed(value)}
      trigger={null}
      width={260}
      collapsedWidth={70}
      className="min-h-screen"
      style={{
        background: '#ffffff',
        boxShadow: '2px 0 12px rgba(0, 0, 0, 0.08)',
        borderRight: '1px solid #f0f0f0'
      }}
    >
      {/* Logo and Brand Section */}
      <div className="flex items-center justify-center h-16 px-5 border-b border-gray-100">
        {!collapsed ? (
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-base">P</span>
            </div>
            <span className="text-xl font-bold text-gray-800">PMS</span>
          </div>
        ) : (
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center shadow-sm">
            <span className="text-white font-bold text-base">P</span>
          </div>
        )}
      </div>

      {/* Collapse Toggle Button */}
      <div className="px-3 py-3 border-b border-gray-100">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full h-9 rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-600 hover:text-blue-600 transition-all duration-200 flex items-center justify-center gap-2"
        >
          {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          {!collapsed && <span className="text-xs font-medium">Collapse</span>}
        </button>
      </div>

      {/* Navigation Menu */}
      <nav className="px-2 py-4 space-y-1">
        {[
          { key: 'dashboard', icon: DashboardOutlined, label: 'Dashboard', href: '/admin/dashboard' },
          { key: 'tasks', icon: CheckSquareOutlined, label: 'My Tasks', href: '/admin/tasks' },
          { key: 'projects', icon: ProjectOutlined, label: 'My Projects', href: '/admin/projects' },
          { key: 'profile', icon: UserOutlined, label: 'My Profile', href: '/admin/profile' },
          { key: 'timesheet', icon: ClockCircleOutlined, label: 'Timesheet', href: '/admin/timesheet' }
        ].map(({ key, icon: Icon, label, href }) => {
          const isActive = getSelectedKey()[0] === key;
          return (
            <Link key={key} href={href}>
              <div
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all duration-200
                  ${isActive 
                    ? 'bg-blue-50 text-blue-600 font-medium' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }
                  ${collapsed ? 'justify-center' : ''}
                `}
              >
                {isActive && !collapsed && (
                  <div className="absolute left-0 w-1 h-8 bg-blue-600 rounded-r-full" />
                )}
                <Icon style={{ fontSize: '18px' }} />
                {!collapsed && (
                  <span className="text-sm">{label}</span>
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* User Profile Section */}
      <div className="absolute bottom-0 left-0 right-0 px-3 py-3 border-t border-gray-100 bg-white">
        {!collapsed ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 px-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center text-white font-semibold text-sm">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{user?.name || 'User'}</p>
                <p className="text-xs text-gray-500 capitalize">{user?.role?.replace('_', ' ') || 'Role'}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full h-8 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700 transition-all duration-200 flex items-center justify-center gap-2 text-xs font-medium"
            >
              <LogoutOutlined />
              <span>Logout</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center text-white font-semibold text-sm">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <button
              onClick={handleLogout}
              className="w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700 transition-all duration-200 flex items-center justify-center"
            >
              <LogoutOutlined style={{ fontSize: '14px' }} />
            </button>
          </div>
        )}
      </div>
    </Sider>
  );
}
