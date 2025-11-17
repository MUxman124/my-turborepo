import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, DatePicker, Button } from 'antd';
import { ClockCircleOutlined } from '@ant-design/icons';
import { Task, TimeLog } from '@/types/types';
import { toast } from 'react-toastify';
import dayjs, { Dayjs } from 'dayjs';
import { useAuth } from '@/context/AuthContext';
import TimeInputSection from './timelog/TimeInputSection';
import TimeLogSummary from './timelog/TimeLogSummary';
import TimeLogTable from './timelog/TimeLogTable';
import { useAddTimeLog, useDeleteTimeLog } from '@/hooks/mutations/useTaskMutations';

const { TextArea } = Input;

interface TimeLogModalProps {
  visible: boolean;
  onCancel: () => void;
  task: Task | null;
  onUpdate: (updatedTask: Task) => void;
}

const TimeLogModal: React.FC<TimeLogModalProps> = ({
  visible,
  onCancel,
  task,
  onUpdate,
}) => {
  const [form] = Form.useForm();
  const { user } = useAuth();
  const [timeLogs, setTimeLogs] = useState<TimeLog[]>([]);
  const [inputMode, setInputMode] = useState<'manual' | 'time'>('time');
  const [calculatedHours, setCalculatedHours] = useState<number | null>(null);
  const [startTime, setStartTime] = useState<Dayjs | null>(null);
  const [endTime, setEndTime] = useState<Dayjs | null>(null);
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || "http://localhost:5000";

  // Mutations
  const addTimeLog = useAddTimeLog();
  const deleteTimeLog = useDeleteTimeLog();

  useEffect(() => {
    if (visible && task) {
      setTimeLogs(task.timeLogs || []);
      form.resetFields();
      form.setFieldsValue({
        date: dayjs(),
        inputMode: 'time',
      });
      setInputMode('time');
      setCalculatedHours(null);
      setStartTime(null);
      setEndTime(null);
    }
  }, [visible, task, form]);

  const calculateDuration = (startTimeValue?: Dayjs | null, endTimeValue?: Dayjs | null) => {
    const start: Dayjs | null = startTimeValue || startTime || form.getFieldValue('startTime');
    const end: Dayjs | null = endTimeValue || endTime || form.getFieldValue('endTime');
    
    if (start && end && dayjs.isDayjs(start) && start.isValid() && dayjs.isDayjs(end) && end.isValid()) {
      const startMinutes = start.hour() * 60 + start.minute();
      const endMinutes = end.hour() * 60 + end.minute();
      let diffInMinutes = endMinutes - startMinutes;
      
      if (diffInMinutes < 0) {
        diffInMinutes = diffInMinutes + (24 * 60);
      }
      
      if (diffInMinutes === 0) {
        diffInMinutes = 1;
      }
      
      const hours = diffInMinutes / 60;
      
      if (hours > 0 && hours <= 24) {
        setCalculatedHours(parseFloat(hours.toFixed(2)));
      } else if (hours > 24) {
        toast.warning('Time difference cannot exceed 24 hours');
        setCalculatedHours(null);
      } else {
        setCalculatedHours(null);
      }
    } else {
      setCalculatedHours(null);
    }
  };

  const handleSubmit = async () => {
    if (!task) return;

    try {
      const values = await form.validateFields();

      // Use calculated hours from time picker or manual input
      const hours = inputMode === 'time' ? calculatedHours : values.hours;
      
      if (!hours || hours <= 0) {
        toast.error('Please enter valid hours');
        return;
      }

      const timeLogData = {
        user: user?._id || '',
        hours: hours,
        description: values.description,
        date: values.date?.toDate ? values.date.toDate().toISOString() : new Date().toISOString(),
      };

      addTimeLog.mutate(
        { taskId: task._id, timeLog: timeLogData },
        {
          onSuccess: (updatedTask) => {
            setTimeLogs(updatedTask.timeLogs || []);
            onUpdate(updatedTask);
            form.resetFields();
            form.setFieldsValue({ date: dayjs(), inputMode: 'time' });
            setCalculatedHours(null);
          },
        }
      );
    } catch (error: any) {
      console.error('Error validating form:', error);
    }
  };

  const handleDelete = (timeLogId: string) => {
    if (!task) return;

    deleteTimeLog.mutate(
      { taskId: task._id, timeLogId },
      {
        onSuccess: (updatedTask) => {
          setTimeLogs(updatedTask.timeLogs || []);
          onUpdate(updatedTask);
        },
      }
    );
  };

  const getTotalHours = () => {
    return timeLogs.reduce((sum, log) => sum + log.hours, 0).toFixed(2);
  };

  const getAverageHours = () => {
    if (timeLogs.length === 0) return '0.0';
    return (parseFloat(getTotalHours()) / timeLogs.length).toFixed(1);
  };

  const handleInputModeChange = (mode: 'manual' | 'time') => {
    setInputMode(mode);
    setCalculatedHours(null);
    setStartTime(null);
    setEndTime(null);
    form.setFieldsValue({ hours: undefined, startTime: undefined, endTime: undefined });
  };

  const handleStartTimeChange = (time: Dayjs | null) => {
    setStartTime(time);
    if (time && endTime) {
      calculateDuration(time, endTime);
    } else if (!time) {
      setCalculatedHours(null);
    }
  };

  const handleEndTimeChange = (time: Dayjs | null) => {
    setEndTime(time);
    if (time && startTime) {
      calculateDuration(startTime, time);
    } else if (!time) {
      setCalculatedHours(null);
    }
  };

  return (
    <Modal
      title={
        <div className="flex items-center gap-2">
          <ClockCircleOutlined className="text-blue-500" />
          <span>Time Logs - {task?.name}</span>
        </div>
      }
      open={visible}
      onCancel={onCancel}
      width={900}
      footer={null}
    >
      <div className="space-y-4">
        {/* Add Time Log Form */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-base font-semibold mb-3">Add Time Log</h3>
          <Form
            form={form}
            layout="vertical"
            name="time_log_form"
          >
            <TimeInputSection
              inputMode={inputMode}
              calculatedHours={calculatedHours}
              onModeChange={handleInputModeChange}
              onStartTimeChange={handleStartTimeChange}
              onEndTimeChange={handleEndTimeChange}
            />

            <div className="grid grid-cols-3 gap-4">
              <Form.Item
                name="date"
                label="Date"
                rules={[{ required: true, message: 'Please select date' }]}
              >
                <DatePicker
                  style={{ width: '100%' }}
                  placeholder="Select date"
                  disabledDate={(current) => current && current > dayjs().endOf('day')}
                />
              </Form.Item>

              <div className="col-span-2">
                <Form.Item label=" " colon={false}>
                  <Button
                    type="primary"
                    onClick={handleSubmit}
                    loading={addTimeLog.isPending}
                    block
                    icon={<ClockCircleOutlined />}
                    disabled={inputMode === 'time' && calculatedHours === null}
                  >
                    Add Time Log
                  </Button>
                </Form.Item>
              </div>
            </div>

            <Form.Item
              name="description"
              label="Description"
              rules={[
                { required: true, message: 'Please input description' },
                { max: 500, message: 'Description cannot exceed 500 characters' }
              ]}
            >
              <TextArea
                rows={2}
                placeholder="What did you work on?"
                showCount
                maxLength={500}
              />
            </Form.Item>
          </Form>
        </div>

        {/* Time Summary */}
        {timeLogs.length > 0 && (
          <TimeLogSummary
            totalHours={getTotalHours()}
            totalEntries={timeLogs.length}
            averageHours={getAverageHours()}
          />
        )}

        {/* Time Logs Table */}
        <div>
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-base font-semibold">Time Log History</h3>
          </div>
          <TimeLogTable
            timeLogs={timeLogs}
            loading={deleteTimeLog.isPending}
            baseUrl={baseUrl}
            currentUserId={user?._id}
            currentUserRole={user?.role}
            onDelete={handleDelete}
          />
        </div>
      </div>
    </Modal>
  );
};

export default TimeLogModal;
