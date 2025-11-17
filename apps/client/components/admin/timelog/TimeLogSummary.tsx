import React from 'react';

interface TimeLogSummaryProps {
  totalHours: string;
  totalEntries: number;
  averageHours: string;
}

const TimeLogSummary: React.FC<TimeLogSummaryProps> = ({
  totalHours,
  totalEntries,
  averageHours,
}) => {
  return (
    <div className="grid grid-cols-3 gap-4">
      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
        <div className="text-sm text-gray-600 mb-1">Total Hours</div>
        <div className="text-2xl font-bold text-blue-600">
          {totalHours}h
        </div>
      </div>
      <div className="bg-green-50 p-4 rounded-lg border border-green-200">
        <div className="text-sm text-gray-600 mb-1">Total Entries</div>
        <div className="text-2xl font-bold text-green-600">
          {totalEntries}
        </div>
      </div>
      <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
        <div className="text-sm text-gray-600 mb-1">Average per Entry</div>
        <div className="text-2xl font-bold text-purple-600">
          {averageHours}h
        </div>
      </div>
    </div>
  );
};

export default TimeLogSummary;
