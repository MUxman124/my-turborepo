'use client'
import React, { useState } from 'react';
import { Layout, Card, Row, Col, Avatar, Typography, Statistic, Tabs, List, Tag, Spin, Button, Form, Input, message } from 'antd';
import { 
  UserOutlined, 
  ProjectOutlined, 
  CheckCircleOutlined,
  MailOutlined,
  PhoneOutlined,
  TeamOutlined,
  CalendarOutlined,
  EditOutlined,
  SaveOutlined,
  CloseOutlined,
  HomeOutlined,
  IdcardOutlined
} from '@ant-design/icons';
import { useAuth } from '@/context/AuthContext';
import { useCurrentUser } from '@/hooks/queries/useUsers';
import { useUpdateProfile } from '@/hooks/mutations/useUserMutations';

const { Content } = Layout;
const { Title } = Typography;
const { TabPane } = Tabs;

interface Task {
  _id: string;
  title: string;
  status: string;
  dueDate: string;
}

interface Project {
  _id: string;
  name: string;
  status: string;
  role: string;
}

const Profile: React.FC = () => {
  const { updateUser } = useAuth();
  const [form] = Form.useForm();
  const [isEditing, setIsEditing] = useState<boolean>(false);

  // Use TanStack Query hooks
  const { data: profileData, isLoading, isError, error, refetch } = useCurrentUser();
  const updateProfile = useUpdateProfile();

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      
      updateProfile.mutate(values, {
        onSuccess: (updatedUser) => {
          // Extract only the safe user properties (without password)
          const { password, ...safeUser } = updatedUser;
          updateUser(safeUser);
          setIsEditing(false);
        },
      });
    } catch (error: any) {
      console.error('Error validating form:', error);
    }
  };

  const handleCancel = () => {
    form.setFieldsValue({
      name: profileData?.name,
      phone: profileData?.phone,
      bio: profileData?.bio || '',
      address: profileData?.address,
      jobTitle: profileData?.jobTitle
    });
    setIsEditing(false);
  };

  // Set form values when profile data is loaded
  React.useEffect(() => {
    if (profileData) {
      form.setFieldsValue({
        name: profileData.name,
        phone: profileData.phone,
        bio: profileData.bio || '',
        address: profileData.address,
        jobTitle: profileData.jobTitle
      });
    }
  }, [profileData, form]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spin size="large" />
      </div>
    );
  }

  if (isError || !profileData) {
    const errorMessage = (error as any)?.response?.data?.message || 'Failed to load profile';
    return (
      <Content className="p-6">
        <div className="max-w-7xl mx-auto text-center">
          <div className="p-8 bg-red-50 rounded-lg border border-red-200">
            <Title level={3} className="text-red-600 mb-4">
              Failed to Load Profile
            </Title>
            <p className="text-gray-600 mb-4">
              {errorMessage}
            </p>
            <Button 
              type="primary" 
              onClick={() => refetch()}
            >
              Retry
            </Button>
          </div>
        </div>
      </Content>
    );
  }

  const displayData = profileData;

  return (
    <Content className="p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <Title level={2}>My Profile</Title>
          {!isEditing ? (
            <Button 
              type="primary" 
              icon={<EditOutlined />}
              onClick={() => setIsEditing(true)}
              size="large"
            >
              Edit Profile
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button 
                icon={<SaveOutlined />}
                type="primary"
                onClick={handleSave}
                loading={updateProfile.isPending}
                size="large"
              >
                Save Changes
              </Button>
              <Button 
                icon={<CloseOutlined />}
                onClick={handleCancel}
                size="large"
              >
                Cancel
              </Button>
            </div>
          )}
        </div>

        <Row gutter={[24, 24]}>
          {/* Profile Overview Card */}
          <Col xs={24} lg={8}>
            <Card className="text-center">
              <Avatar 
                size={120} 
                src={displayData.profilePicture}
                icon={!displayData.profilePicture && <UserOutlined />}
                className="mb-4"
              />
              <Title level={3} className="mb-2">{displayData.name}</Title>
              <Tag color="blue" className="text-sm px-3 py-1">{displayData.role?.toUpperCase()}</Tag>
              
              <div className="mt-6 text-left">
                <div className="mb-4 pb-4 border-b">
                  <div className="flex items-center gap-2 text-gray-600 mb-1">
                    <MailOutlined />
                    <span className="text-xs font-semibold">EMAIL</span>
                  </div>
                  <p className="text-sm ml-6">{displayData.email}</p>
                  <p className="text-xs text-gray-400 ml-6 mt-1">Cannot be changed</p>
                </div>
              </div>
            </Card>
          </Col>

          {/* Profile Details & Edit Form */}
          <Col xs={24} lg={16}>
            <Card title="Profile Information">
              {isEditing ? (
                <Form
                  form={form}
                  layout="vertical"
                  className="space-y-4"
                >
                  <Form.Item
                    label="Full Name"
                    name="name"
                    rules={[{ required: true, message: 'Please enter your name' }]}
                  >
                    <Input 
                      prefix={<UserOutlined />}
                      placeholder="Enter your full name" 
                      size="large"
                    />
                  </Form.Item>

                  <Form.Item
                    label="Job Title"
                    name="jobTitle"
                    rules={[{ required: true, message: 'Please enter your job title' }]}
                  >
                    <Input 
                      prefix={<IdcardOutlined />}
                      placeholder="e.g. Senior Developer" 
                      size="large"
                    />
                  </Form.Item>

                  <Form.Item
                    label="Phone Number"
                    name="phone"
                    rules={[{ required: true, message: 'Please enter your phone number' }]}
                  >
                    <Input 
                      prefix={<PhoneOutlined />}
                      placeholder="Enter your phone number" 
                      size="large"
                    />
                  </Form.Item>

                  <Form.Item
                    label="Address"
                    name="address"
                    rules={[{ required: true, message: 'Please enter your address' }]}
                  >
                    <Input 
                      prefix={<HomeOutlined />}
                      placeholder="Enter your address" 
                      size="large"
                    />
                  </Form.Item>

                  <Form.Item
                    label="Bio"
                    name="bio"
                  >
                    <Input.TextArea 
                      placeholder="Tell us about yourself..." 
                      rows={4}
                      showCount
                      maxLength={500}
                    />
                  </Form.Item>
                </Form>
              ) : (
                <div className="space-y-4">
                  <div className="pb-4 border-b">
                    <div className="flex items-center gap-2 text-gray-600 mb-2">
                      <UserOutlined />
                      <span className="text-xs font-semibold">FULL NAME</span>
                    </div>
                    <p className="text-base ml-6">{displayData.name}</p>
                  </div>

                  <div className="pb-4 border-b">
                    <div className="flex items-center gap-2 text-gray-600 mb-2">
                      <IdcardOutlined />
                      <span className="text-xs font-semibold">JOB TITLE</span>
                    </div>
                    <p className="text-base ml-6">{displayData.jobTitle}</p>
                  </div>

                  <div className="pb-4 border-b">
                    <div className="flex items-center gap-2 text-gray-600 mb-2">
                      <PhoneOutlined />
                      <span className="text-xs font-semibold">PHONE</span>
                    </div>
                    <p className="text-base ml-6">{displayData.phone}</p>
                  </div>

                  <div className="pb-4 border-b">
                    <div className="flex items-center gap-2 text-gray-600 mb-2">
                      <HomeOutlined />
                      <span className="text-xs font-semibold">ADDRESS</span>
                    </div>
                    <p className="text-base ml-6">{displayData.address}</p>
                  </div>

                  <div className="pb-4 border-b">
                    <div className="flex items-center gap-2 text-gray-600 mb-2">
                      <TeamOutlined />
                      <span className="text-xs font-semibold">BIO</span>
                    </div>
                    <p className="text-base ml-6 text-gray-600">
                      {displayData.bio || 'No bio added yet'}
                    </p>
                  </div>

                  <div className="pb-4">
                    <div className="flex items-center gap-2 text-gray-600 mb-2">
                      <CalendarOutlined />
                      <span className="text-xs font-semibold">MEMBER SINCE</span>
                    </div>
                    <p className="text-base ml-6">
                      {displayData.createdAt ? new Date(displayData.createdAt).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      }) : 'N/A'}
                    </p>
                  </div>
                </div>
              )}
            </Card>
          </Col>
        </Row>
      </div>
    </Content>
  );
};

export default Profile;
