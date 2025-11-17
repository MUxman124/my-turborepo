import React from 'react';
import { Card, Avatar, Badge, Typography, Tooltip } from 'antd';
import { UserOutlined, TeamOutlined } from '@ant-design/icons';
import { User } from '@/types/types';

const { Text } = Typography;
const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || "http://localhost:5000";

interface ProjectTeamProps {
  projectManager: User;
  teamMembers: User[];
}

const ProjectTeam: React.FC<ProjectTeamProps> = ({
  projectManager,
  teamMembers,
}) => {
  return (
    <Card
      title={
        <div className="flex items-center gap-2">
          <TeamOutlined className="text-blue-500" />
          <Text strong className="text-base">Team Members</Text>
        </div>
      }
      className="shadow-sm"
    >
      {/* Project Manager */}
      <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
        <div className="flex items-center gap-3">
          <Badge.Ribbon text="Manager" color="blue">
            <Avatar
              size={56}
              src={projectManager?.profilePicture ?
                `${baseUrl}/${projectManager.profilePicture.replace(/\\/g, "/")}` :
                undefined
              }
              icon={!projectManager?.profilePicture && <UserOutlined />}
              className="border-2 border-blue-400"
            />
          </Badge.Ribbon>
          <div className="ml-8">
            <Text strong className="text-base">{projectManager?.name}</Text>
            <div className="text-sm text-gray-500">{projectManager?.email}</div>
          </div>
        </div>
      </div>

      {/* Team Members Grid */}
      <div className="grid grid-cols-2 gap-3">
        {teamMembers.map(member => (
          <Tooltip key={member._id} title={member.email}>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer border border-gray-200">
              <Avatar
                size={40}
                src={member.profilePicture ?
                  `${baseUrl}/${member.profilePicture.replace(/\\/g, "/")}` :
                  undefined
                }
                icon={!member.profilePicture && <UserOutlined />}
              />
              <div className="flex-1 min-w-0">
                <Text strong className="block truncate">{member.name}</Text>
                <Text type="secondary" className="text-xs block truncate">{member.role}</Text>
              </div>
            </div>
          </Tooltip>
        ))}
      </div>
    </Card>
  );
};

export default ProjectTeam;
