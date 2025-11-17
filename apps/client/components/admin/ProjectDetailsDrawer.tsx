import React from 'react';
import { Drawer, Tag, Typography, Card } from 'antd';
import { RocketOutlined } from '@ant-design/icons';
import { Project } from '@/types/types';
import ProjectStatusBanner from './project/ProjectStatusBanner';
import ProjectMetrics from './project/ProjectMetrics';
import ProjectTeam from './project/ProjectTeam';
import ProjectTasksBreakdown from './project/ProjectTasksBreakdown';
import ProjectTimeline from './project/ProjectTimeline';

const { Title, Text, Paragraph } = Typography;
const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || "http://localhost:5000";

const ProjectDetailsDrawer: React.FC<{
  project: Project | null;
  visible: boolean;
  onClose: () => void;
}> = ({ project, visible, onClose }) => {
  if (!project) return null;

  const calculateProgress = () => {
    if (!project.tasks.length) return 0;
    const completed = project.tasks.filter(task => task.status === 'done').length;
    return Math.round((completed / project.tasks.length) * 100);
  };

  const getDaysRemaining = () => {
    const today = new Date();
    const endDate = new Date(project.endDate);
    const diffTime = endDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getProjectDuration = () => {
    const start = new Date(project.startDate);
    const end = new Date(project.endDate);
    const diffTime = end.getTime() - start.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const progress = calculateProgress();
  const daysRemaining = getDaysRemaining();
  const projectDuration = getProjectDuration();

  return (
    <Drawer
      title={
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
            <RocketOutlined className="text-white text-lg" />
          </div>
          <div>
            <Title level={4} className="!mb-0">{project.name}</Title>
            <Text type="secondary" className="text-xs">Project Details</Text>
          </div>
        </div>
      }
      width={800}
      open={visible}
      onClose={onClose}
      styles={{
        header: {
          borderBottom: '1px solid #f0f0f0',
          paddingBottom: '16px'
        }
      }}
    >
      <div className="space-y-6">
        <ProjectStatusBanner
          status={project.status}
          category={project.category}
          daysRemaining={daysRemaining}
          projectDuration={projectDuration}
        />

        <ProjectMetrics
          progress={progress}
          totalTasks={project.tasks.length}
          teamSize={project.team.length + 1}
          daysRemaining={daysRemaining}
        />

        {/* Project Description */}
        <Card title={<Text strong className="text-base">📝 Description</Text>} className="shadow-sm">
          <div 
            className="text-gray-600 prose prose-sm max-w-none dark:prose-invert"
            dangerouslySetInnerHTML={{ 
              __html: project.description || '<p class="text-gray-400">No description provided.</p>' 
            }}
          />
        </Card>

        <ProjectTeam
          projectManager={project.project_manager}
          teamMembers={project.team}
        />

        <ProjectTasksBreakdown tasks={project.tasks} />

        <ProjectTimeline
          createdAt={project.createdAt}
          startDate={project.startDate}
          updatedAt={project.updatedAt}
          endDate={project.endDate}
          status={project.status}
          daysRemaining={daysRemaining}
        />

        {/* Tags */}
        {project.tags && project.tags.length > 0 && (
          <Card
            title={
              <div className="flex items-center gap-2">
                <Text strong className="text-base">🏷️ Tags</Text>
              </div>
            }
            className="shadow-sm"
          >
            <div className="flex flex-wrap gap-2">
              {project.tags.map((tag, index) => (
                <Tag
                  key={tag}
                  color={['blue', 'green', 'purple', 'orange', 'cyan', 'magenta'][index % 6]}
                  className="!px-3 !py-1 !text-sm"
                >
                  {tag}
                </Tag>
              ))}
            </div>
          </Card>
        )}
      </div>
    </Drawer>
  );
};

export default ProjectDetailsDrawer;