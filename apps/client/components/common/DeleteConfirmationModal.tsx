import React from 'react';
import { Modal, Button } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';

interface DeleteConfirmationModalProps {
  visible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title?: string;
  content?: string;
  type?: 'user' | 'task' | 'project' | 'order';
  loading?: boolean;
}

const DeleteConfirmationModal: React.FC<DeleteConfirmationModalProps> = ({
  visible,
  onConfirm,
  onCancel,
  title,
  content,
  type = 'user',
  loading = false,
}) => {
  const getModalConfig = () => {
    const configs = {
      user: {
        title: title || 'Delete User',
        content: content || 'Are you sure you want to delete this user? This action cannot be undone.',
        okText: 'Delete User',
        okType: 'danger' as const,
        icon: <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />
      },
      task: {
        title: title || 'Delete Task',
        content: content || 'Are you sure you want to delete this task? This action cannot be undone.',
        okText: 'Delete Task',
        okType: 'danger' as const,
        icon: <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />
      },
      project: {
        title: title || 'Delete Project',
        content: content || 'Are you sure you want to delete this project? This action cannot be undone and all associated tasks will be deleted.',
        okText: 'Delete Project',
        okType: 'danger' as const,
        icon: <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />
      },
      order: {
        title: title || 'Delete Order',
        content: content || 'Are you sure you want to delete this order? This action cannot be undone.',
        okText: 'Delete Order',
        okType: 'danger' as const,
        icon: <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />
      }
    };

    return configs[type] || configs.user;
  };

  const config = getModalConfig();

  return (
    <Modal
      title={config.title}
      open={visible}
      onOk={onConfirm}
      onCancel={onCancel}
      okText={config.okText}
      okType={config.okType}
      cancelText="Cancel"
      confirmLoading={loading}
      centered
      width={400}
    >
      <div style={{ textAlign: 'center', padding: '20px 0' }}>
        {config.icon}
        <p style={{ margin: '16px 0', fontSize: '16px' }}>
          {config.content}
        </p>
      </div>
    </Modal>
  );
};

export default DeleteConfirmationModal;
