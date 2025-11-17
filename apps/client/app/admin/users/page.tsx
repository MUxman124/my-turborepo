"use client";
import React, { useState } from "react";
import {
  Button,
  Input,
  Select,
} from "antd";
import {
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import UserModal from "@/components/admin/UserModal";
import { UserTable } from "@/components/admin/users";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useUsers } from "@/hooks/queries/useUsers";
import { 
  useCreateUser, 
  useUpdateUser, 
  useUpdateUserStatus 
} from "@/hooks/mutations/useUserMutations";
import type { UserRole } from "@/types/types";

const { Option } = Select;

interface UserData {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  profilePicture?: string;
  department?: string;
  jobTitle?: string;
  bio?: string;
  phone?: string;
  address?: string;
}

const UsersPage = () => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || "http://localhost:5000"; 
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  const [searchText, setSearchText] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | undefined>(undefined);

  // TanStack Query hooks
  const { data: users = [], isLoading: loading } = useUsers({
    name: searchText,
    role: roleFilter,
  });
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const updateUserStatus = useUpdateUserStatus();

  const handleStatusToggle = (_id: string, checked: boolean) => {
    updateUserStatus.mutate({ id: _id, isActive: checked });
  };

  const handleDelete = (_id: string) => {
    // Note: Delete functionality would need a useDeleteUser mutation hook
    // For now, keeping the local state update
    console.log('Delete user:', _id);
  };

  const handleEdit = (user: UserData) => {
    setEditingUser(user);
    setIsModalVisible(true);
  };

  // No need for client-side filtering since TanStack Query handles it via filters

  const handleModalSubmit = (userData: any) => {
    const formData = new FormData();

    for (const key in userData) {
      if (key === "profilePicture") {
        // Handle file upload
        if (userData.profilePicture && typeof userData.profilePicture === 'object' && userData.profilePicture.originFileObj) {
          formData.append("profilePicture", userData.profilePicture.originFileObj);
        }
      } else if (key === "isActive") {
        // Ensure boolean values are properly converted to strings
        formData.append(key, userData[key] ? "true" : "false");
      } else if (userData[key] !== undefined && userData[key] !== null) {
        // For other fields
        formData.append(key, userData[key]);
      }
    }

    if (editingUser) {
      updateUser.mutate(
        { id: editingUser._id, data: formData },
        {
          onSuccess: () => {
            setIsModalVisible(false);
            setEditingUser(null);
          },
        }
      );
    } else {
      createUser.mutate(formData, {
        onSuccess: () => {
          setIsModalVisible(false);
          setEditingUser(null);
        },
      });
    }
  };

  const handleModalCancel = () => {
    setIsModalVisible(false);
    setEditingUser(null);
  };



  const pageContent = (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Users</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            setEditingUser(null);
            setIsModalVisible(true);
          }}
        >
          Add User
        </Button>
      </div>

      <div className="flex gap-4 mb-6">
        <Input
          placeholder="Search users by name..."
          prefix={<SearchOutlined />}
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          className="max-w-xs"
          allowClear
        />
        <Select
          placeholder="Filter by role"
          allowClear
          onChange={(value) => setRoleFilter(value as UserRole | undefined)}
          className="w-48"
          value={roleFilter}
        >
          <Option value="admin">Admin</Option>
          <Option value="project_manager">Project Manager</Option>
          <Option value="team_lead">Team Lead</Option>
          <Option value="developer">Developer</Option>
          <Option value="tester">Tester</Option>
        </Select>
      </div>

      <UserTable
        users={users as any}
        loading={loading}
        baseUrl={baseUrl}
        onStatusToggle={handleStatusToggle}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <UserModal
        visible={isModalVisible}
        onCancel={handleModalCancel}
        onSubmit={handleModalSubmit}
        initialValues={editingUser}
        loading={createUser.isPending || updateUser.isPending}
      />
    </div>
  );

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      {pageContent}
    </ProtectedRoute>
  );
};

export default UsersPage;
