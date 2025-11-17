import { useState } from 'react';
import DeleteConfirmationModal from '@/components/common/DeleteConfirmationModal';

interface DeleteConfirmationOptions {
  onConfirm: () => Promise<void> | void;
  title?: string;
  content?: string;
  type?: 'user' | 'task' | 'project' | 'order';
}

export const useDeleteConfirmation = () => {
  const [modalState, setModalState] = useState<{
    visible: boolean;
    loading: boolean;
    options?: DeleteConfirmationOptions;
  }>({
    visible: false,
    loading: false,
  });

  const showDeleteConfirm = (options: DeleteConfirmationOptions) => {
    setModalState({
      visible: true,
      loading: false,
      options,
    });
  };

  const handleConfirm = async () => {
    if (!modalState.options?.onConfirm) return;

    setModalState(prev => ({ ...prev, loading: true }));
    
    try {
      await modalState.options.onConfirm();
      setModalState({ visible: false, loading: false });
    } catch (error) {
      setModalState(prev => ({ ...prev, loading: false }));
      throw error;
    }
  };

  const handleCancel = () => {
    setModalState({ visible: false, loading: false });
  };

  const DeleteModal = () => (
    <DeleteConfirmationModal
      visible={modalState.visible}
      onConfirm={handleConfirm}
      onCancel={handleCancel}
      title={modalState.options?.title}
      content={modalState.options?.content}
      type={modalState.options?.type}
      loading={modalState.loading}
    />
  );

  return {
    showDeleteConfirm,
    DeleteModal,
  };
};
