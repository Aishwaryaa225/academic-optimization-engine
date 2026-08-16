import React from 'react';

const CourseSelector = ({ courses, selectedCourse, onCourseChange }) => {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Select Course
      </label>
      <select
        value={selectedCourse}
        onChange={(e) => onCourseChange(e.target.value)}
        className="input-field"
      >
        <option value="">Choose a course...</option>
        {courses.map(course => (
          <option key={course.id} value={course.id}>
            {course.name} ({course.code})
          </option>
        ))}
      </select>
    </div>
  );
};

export default CourseSelector;
