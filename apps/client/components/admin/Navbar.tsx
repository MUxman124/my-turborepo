'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Layout, Menu, Dropdown, Avatar, Badge, Space, Button, Tooltip } from 'antd';
import {
  UserOutlined,
  LogoutOutlined,
  SettingOutlined,
  BellOutlined,
  MenuOutlined,
  SunOutlined,
  MoonOutlined
} from '@ant-design/icons';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';

const { Header } = Layout;

const Navbar = () => {
  const { logout, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || "http://localhost:5000";

  const handleLogout = async () => {
    try {
      await logout();
      router.push('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleMenuClick = ({ key }: { key: string }) => {
    switch (key) {
      case 'profile':
        router.push('/admin/profile');
        break;
      case 'settings':
        router.push('/admin/settings');
        break;
      case 'logout':
        handleLogout();
        break;
      default:
        break;
    }
  };

  const userMenu = (
    <Menu onClick={handleMenuClick}>
      <Menu.Item key="profile" icon={<UserOutlined />}>
        <Space direction="vertical" size={0}>
          <span>{user?.name}</span>
          <span className="text-xs text-gray-500">{user?.email}</span>
        </Space>
      </Menu.Item>
      <Menu.Divider />
      <Menu.Item key="settings" icon={<SettingOutlined />}>
        Settings
      </Menu.Item>
      <Menu.Item key="logout" icon={<LogoutOutlined />}>
        Logout
      </Menu.Item>
    </Menu>
  );

  const mobileMenu = (
    <Menu mode="inline">
      <Menu.Item key="profile" icon={<UserOutlined />} onClick={() => router.push('/profile')}>
        Profile
      </Menu.Item>
      <Menu.Item key="settings" icon={<SettingOutlined />} onClick={() => router.push('/settings')}>
        Settings
      </Menu.Item>
      <Menu.Item key="logout" icon={<LogoutOutlined />} onClick={handleLogout}>
        Logout
      </Menu.Item>
    </Menu>
  );

  return (
    <Header className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-4 sm:px-6 flex items-center justify-between shadow-sm transition-colors duration-200">
      <div className="flex items-center gap-3">
        <Button
          type="text"
          icon={<MenuOutlined className="text-gray-700 dark:text-gray-300" />}
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="md:hidden hover:bg-gray-100 dark:hover:bg-gray-800"
        />
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">PM</span>
          </div>
          <h1 className="text-lg sm:text-xl font-bold m-0 text-gray-900 dark:text-white hidden sm:block">
            Project Management
          </h1>
        </div>
      </div>

      <Space size="middle" className="flex items-center">
        {/* Theme Toggle */}
        <Tooltip title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}>
          <Button
            type="text"
            icon={theme === 'light' ? <MoonOutlined /> : <SunOutlined />}
            onClick={toggleTheme}
            className="hidden sm:flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
          />
        </Tooltip>

        {/* Notifications */}
        <Tooltip title="Notifications">
          <Badge count={3} size="small" offset={[-2, 2]}>
            <Button 
              type="text" 
              icon={<BellOutlined className="text-lg" />} 
              onClick={() => router.push('/notifications')}
              className="hidden sm:flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
            />
          </Badge>
        </Tooltip>
        
        {/* User Menu */}
        <Dropdown overlay={userMenu} trigger={['click']} placement="bottomRight">
          <Space className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 px-2 py-1 rounded-lg transition-colors">
            <span className="hidden md:block text-sm font-medium text-gray-900 dark:text-white">
              {user?.name}
            </span>
            <Avatar 
              size={36}
              src={user?.profilePicture ? `${baseUrl}/${user.profilePicture.replace(/\\/g, "/")}` : undefined}
              icon={!user?.profilePicture && <UserOutlined />}
              alt={user?.name}
              className="border-2 border-gray-200 dark:border-gray-700"
            />
          </Space>
        </Dropdown>
      </Space>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="absolute top-16 left-0 w-full bg-white dark:bg-gray-900 shadow-lg md:hidden border-b border-gray-200 dark:border-gray-700">
          {mobileMenu}
        </div>
      )}
    </Header>
  );
};

export default Navbar;