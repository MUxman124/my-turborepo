import React from 'react';
import { Form, InputNumber, TimePicker, Radio, Tag } from 'antd';
import { ClockCircleOutlined } from '@ant-design/icons';
import { Dayjs } from 'dayjs';

interface TimeInputSectionProps {
  inputMode: 'manual' | 'time';
  calculatedHours: number | null;
  onModeChange: (mode: 'manual' | 'time') => void;
  onStartTimeChange: (time: Dayjs | null) => void;
  onEndTimeChange: (time: Dayjs | null) => void;
}

const TimeInputSection: React.FC<TimeInputSectionProps> = ({
  inputMode,
  calculatedHours,
  onModeChange,
  onStartTimeChange,
  onEndTimeChange,
}) => {
  return (
    <>
      <Form.Item label="Input Method">
        <Radio.Group 
          value={inputMode} 
          onChange={(e) => onModeChange(e.target.value)}
          buttonStyle="solid"
        >
          <Radio.Button value="time">Start/End Time</Radio.Button>
          <Radio.Button value="manual">Manual Hours</Radio.Button>
        </Radio.Group>
      </Form.Item>

      <div className="grid grid-cols-3 gap-4">
        {inputMode === 'time' ? (
          <>
            <Form.Item
              name="startTime"
              label="Start Time"
              rules={[{ required: true, message: 'Please select start time' }]}
            >
              <TimePicker
                style={{ width: '100%' }}
                use12Hours
                format="h:mm A"
                placeholder="Start time"
                minuteStep={5}
                onChange={onStartTimeChange}
              />
            </Form.Item>

            <Form.Item
              name="endTime"
              label="End Time"
              rules={[{ required: true, message: 'Please select end time' }]}
            >
              <TimePicker
                style={{ width: '100%' }}
                use12Hours
                format="h:mm A"
                placeholder="End time"
                minuteStep={5}
                onChange={onEndTimeChange}
              />
            </Form.Item>

            <Form.Item label="Calculated Duration">
              <div className="h-8 flex items-center">
                {calculatedHours !== null ? (
                  <Tag color="green" className="text-base px-3 py-1">
                    <ClockCircleOutlined /> {Math.floor(calculatedHours)}h {Math.round((calculatedHours - Math.floor(calculatedHours)) * 60)}m
                  </Tag>
                ) : (
                  <span className="text-gray-400 text-sm">Select times</span>
                )}
              </div>
            </Form.Item>
          </>
        ) : (
          <>
            <Form.Item
              name="hours"
              label="Hours"
              rules={[
                { required: true, message: 'Please input hours' },
                { type: 'number', min: 0.1, max: 24, message: 'Hours must be between 0.1 and 24' }
              ]}
            >
              <InputNumber
                style={{ width: '100%' }}
                placeholder="Enter hours"
                step={0.25}
                min={0.1}
                max={24}
              />
            </Form.Item>
            <div className="col-span-2"></div>
          </>
        )}
      </div>
    </>
  );
};

export default TimeInputSection;
