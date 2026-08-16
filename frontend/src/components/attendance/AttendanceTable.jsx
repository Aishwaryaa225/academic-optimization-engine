import React from 'react';
import { CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

const AttendanceTable = ({ 
  students, 
  onAttendanceChange, 
  loading = false 
}) => {
  const getStatusIcon = (status) => {
    switch (status) {
      case 'present':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'absent':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getAttendanceColor = (attendance) => {
    if (attendance >= 75) return 'text-green-600';
    if (attendance >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Student
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Email
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Overall Attendance
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Today's Status
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {students.map((student) => (
            <tr key={student.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900">
                  {student.name}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-500">
                  {student.email}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className={`text-sm font-medium ${getAttendanceColor(student.attendance)}`}>
                  {student.attendance}%
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  {getStatusIcon(student.status)}
                  <span className="ml-2 text-sm text-gray-900 capitalize">
                    {student.status}
                  </span>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div className="flex space-x-2">
                  <button
                    onClick={() => onAttendanceChange(student.id, 'present')}
                    className="text-green-600 hover:text-green-900 px-2 py-1 rounded bg-green-50"
                  >
                    Present
                  </button>
                  <button
                    onClick={() => onAttendanceChange(student.id, 'absent')}
                    className="text-red-600 hover:text-red-900 px-2 py-1 rounded bg-red-50"
                  >
                    Absent
                  </button>
                  <button
                    onClick={() => onAttendanceChange(student.id, 'late')}
                    className="text-yellow-600 hover:text-yellow-900 px-2 py-1 rounded bg-yellow-50"
                  >
                    Late
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AttendanceTable;
