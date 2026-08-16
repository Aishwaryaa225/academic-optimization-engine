import React from 'react';
import { BookOpen, Edit, Trash2, Users, Calendar } from 'lucide-react';

const CourseCard = ({ 
  course, 
  onEdit, 
  onDelete, 
  onEnroll,
  showActions = true 
}) => {
  const getStatusColor = (status) => {
    return status === 'Active' 
      ? 'bg-green-100 text-green-800' 
      : 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="card hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <BookOpen className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {course.name}
            </h3>
            <p className="text-sm text-gray-500">{course.code}</p>
          </div>
        </div>
        <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(course.status)}`}>
          {course.status}
        </span>
      </div>
      
      <div className="mt-4 space-y-2">
        <p className="text-sm text-gray-600">{course.description}</p>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Credits:</span>
            <span className="font-medium">{course.credits}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Faculty:</span>
            <span className="font-medium">{course.faculty}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Students:</span>
            <span className="font-medium">{course.students || course.enrolledStudents?.length || 0}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Department:</span>
            <span className="font-medium">{course.department}</span>
          </div>
        </div>
        
        {course.schedule && (
          <div className="text-sm">
            <span className="text-gray-500">Schedule:</span>
            <p className="font-medium text-xs mt-1">{course.schedule}</p>
          </div>
        )}
      </div>

      {showActions && (
        <div className="mt-4 flex space-x-2">
          <button
            onClick={() => onEdit(course)}
            className="flex-1 btn btn-secondary text-sm"
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDelete(course.id)}
            className="flex-1 bg-red-100 text-red-700 px-3 py-2 rounded-md hover:bg-red-200 text-sm"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default CourseCard;
