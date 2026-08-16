import React from 'react';
import { Edit, Trash2, Mail, Phone, BookOpen, User } from 'lucide-react';

const FacultyCard = ({ 
  faculty, 
  onEdit, 
  onDelete,
  showActions = true 
}) => {
  return (
    <div className="card hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-3">
          <div className="flex-shrink-0 h-12 w-12">
            <div className="h-12 w-12 rounded-full bg-gray-300 flex items-center justify-center">
              <User className="h-6 w-6 text-gray-600" />
            </div>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {faculty.name}
            </h3>
            <p className="text-sm text-gray-500">{faculty.email}</p>
          </div>
        </div>
        <span className={`px-2 py-1 text-xs rounded-full ${
          faculty.isActive 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          {faculty.isActive ? 'Active' : 'Inactive'}
        </span>
      </div>
      
      <div className="mt-4 space-y-2">
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Department:</span>
            <span className="font-medium">{faculty.department}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Courses:</span>
            <span className="font-medium">{faculty.courses?.length || 0}</span>
          </div>
        </div>

        <div className="text-sm space-y-1">
          <div className="flex items-center">
            <Mail className="h-4 w-4 mr-2 text-gray-400" />
            <span className="truncate">{faculty.email}</span>
          </div>
          {faculty.phone && (
            <div className="flex items-center">
              <Phone className="h-4 w-4 mr-2 text-gray-400" />
              <span>{faculty.phone}</span>
            </div>
          )}
        </div>

        {faculty.specialization && (
          <div className="text-sm">
            <span className="text-gray-500">Specialization:</span>
            <p className="font-medium text-xs mt-1">{faculty.specialization}</p>
          </div>
        )}

        {faculty.courses && faculty.courses.length > 0 && (
          <div className="text-sm">
            <span className="text-gray-500">Assigned Courses:</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {faculty.courses.map((course, index) => (
                <span key={index} className="px-2 py-1 bg-blue-100 text-xs rounded">
                  {course.code || course}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {showActions && (
        <div className="mt-4 flex space-x-2">
          <button
            onClick={() => onEdit(faculty)}
            className="flex-1 btn btn-secondary text-sm"
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDelete(faculty.id)}
            className="flex-1 bg-red-100 text-red-700 px-3 py-2 rounded-md hover:bg-red-200 text-sm"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default FacultyCard;
