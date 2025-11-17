"use client";
import React, { useState, useMemo, memo } from "react";
import {
  Input,
  Select,
  DatePicker,
  Button,
} from "antd";
import {
  SearchOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { Project, ProjectFilters } from "@/types/types";
import ProjectModal from "@/components/admin/ProjectModal";
import { ProjectTable } from "@/components/admin/projects";
const { Option } = Select;
const { RangePicker } = DatePicker;
import dayjs from "dayjs";
import { useAuth } from "@/context/AuthContext";
import ProjectDetailsDrawer from "@/components/admin/ProjectDetailsDrawer";
import { useCanAccess } from "@/hooks/useCanAccess";
import { useProjects } from "@/hooks/queries/useProjects";
import { useAssignableUsers } from "@/hooks/queries/useUsers";
import { useCreateProject, useUpdateProject, useDeleteProject } from "@/hooks/mutations/useProjectMutations";

const ProjectsPage: React.FC = () => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || "http://localhost:5000";
  const { user } = useAuth();
  const { data: users = [] } = useAssignableUsers(); // Use TanStack Query for users
  const { canCreateProject, canDeleteProject, canUpdateProject } = useCanAccess();
  const [searchText, setSearchText] = useState("");
  const [selectedTeam, setSelectedTeam] = useState<string[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string | null>("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>("");
  const [selectedLead, setSelectedLead] = useState<string | null>("");
  const [dateRange, setDateRange] = useState<[string, string] | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  // Build filters object for TanStack Query
  const filters: ProjectFilters = useMemo(() => {
    const f: ProjectFilters = {};
    if (searchText) f.name = searchText;
    if (selectedTeam.length > 0) f.team = selectedTeam;
    if (selectedLead) f.project_manager = selectedLead;
    if (selectedCategory) f.category = selectedCategory as any;
    if (selectedStatus) f.status = selectedStatus as any;
    if (dateRange?.[0]) f.startDate = dateRange[0];
    if (dateRange?.[1]) f.endDate = dateRange[1];
    return f;
  }, [searchText, selectedTeam, selectedLead, selectedCategory, selectedStatus, dateRange]);

  // Use TanStack Query hooks
  const { data: projectsData = [], isLoading: loading } = useProjects(filters);
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const deleteProject = useDeleteProject();

  const showModal = () => {
    setIsModalVisible(true);
    setEditingProject(null);
  };

  const handleEditProject = (values: any) => {
    const projectData = {
      ...values,
      startDate: values.dates[0].toISOString(),
      endDate: values.dates[1].toISOString(),
    };

    if (editingProject?._id) {
      updateProject.mutate(
        { _id: editingProject._id, ...projectData },
        {
          onSuccess: () => {
            setIsModalVisible(false);
            setEditingProject(null);
          },
        }
      );
    } else {
      createProject.mutate(projectData, {
        onSuccess: () => {
          setIsModalVisible(false);
          setEditingProject(null);
        },
      });
    }
  };

  const handleEditClick = (project: Project) => {
    setEditingProject(project);
    setIsModalVisible(true);
  };

  const handleDeleteProject = (id: string) => {
    deleteProject.mutate(id);
  };

  const handleViewProject = (project: Project) => {
    setSelectedProject(project);
    setDrawerVisible(true);
  };

  const getUserOptions = useMemo(() => {
    if (!users) return [];
    return users.map((user) => (
      <Option key={user._id} value={user._id}>
        {user.name}
      </Option>
    ));
  }, [users]);

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Projects</h1>
        {canCreateProject() && (
          <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
            Add Project
          </Button>
        )}
      </div>
      
      <div className="grid grid-cols-6 gap-4 mb-6">
        <Input
          placeholder="Search projects..."
          prefix={<SearchOutlined />}
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          allowClear
        />
        <Select
          mode="multiple"
          placeholder="Filter by team"
          onChange={(value) => setSelectedTeam(value)}
          className="w-full"
          allowClear
        >
          {getUserOptions}
        </Select>
        <Select
          placeholder="Filter by lead"
          onChange={(value) => setSelectedLead(value)}
          className="w-full"
          allowClear
        >
          {getUserOptions}
        </Select>
        <Select
          placeholder="Filter by category"
          onChange={(value) => setSelectedCategory(value)}
          className="w-full"
          allowClear
        >
          <Option value="web">Web Development</Option>
          <Option value="mobile">Mobile App</Option>
          <Option value="desktop">Desktop App</Option>
        </Select>
        <Select
          placeholder="Filter by status"
          onChange={(value) => setSelectedStatus(value)}
          className="w-full"
          allowClear
        >
          <Option value="backlog">Backlog</Option>
          <Option value="todo">To Do</Option>
          <Option value="in_progress">In Progress</Option>
          <Option value="in_review">In Review</Option>
          <Option value="testing">Testing / QA</Option>
          <Option value="ready_for_deployment">Ready for Deployment</Option>
          <Option value="done">Done</Option>
        </Select>
        <RangePicker
          className="w-full"
          onChange={(dates) => {
            if (dates) {
              setDateRange([
                dates[0]?.format("YYYY-MM-DD") || "",
                dates[1]?.format("YYYY-MM-DD") || "",
              ]);
            } else {
              setDateRange(null);
            }
          }}
        />
      </div>
      
      <ProjectTable
        projects={projectsData || []}
        loading={loading}
        baseUrl={baseUrl}
        canUpdateProject={canUpdateProject()}
        canDeleteProject={canDeleteProject()}
        onEdit={handleEditClick}
        onView={handleViewProject}
        onDelete={handleDeleteProject}
      />

      <ProjectDetailsDrawer
        project={selectedProject}
        visible={drawerVisible}
        onClose={() => {
          setDrawerVisible(false);
          setSelectedProject(null);
        }}
      />
      
      <ProjectModal
        visible={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false);
          setEditingProject(null);
        }}
        onSubmit={handleEditProject}
        initialValues={
          editingProject
            ? {
                ...editingProject,
                dates: [
                  dayjs(editingProject.startDate),
                  dayjs(editingProject.endDate),
                ],
                project_manager: editingProject.project_manager?._id,
                team: editingProject.team?.map((member) => member._id),
              }
            : undefined
        }
        title={editingProject ? "Edit Project" : "Create Project"}
        loading={createProject.isPending || updateProject.isPending}
      />
    </div>
  );
};

export default memo(ProjectsPage);
