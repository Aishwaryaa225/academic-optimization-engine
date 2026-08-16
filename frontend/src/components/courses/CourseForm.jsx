import React from 'react';

const CourseForm = ({ 
  course, 
  onSubmit, 
  onCancel, 
  loading = false 
}) => {
  const [formData, setFormData] = React.useState({
    name: course?.name || '',
    code: course?.code || '',
    description: course?.description || '',
    credits: course?.credits || '',
    faculty: course?.faculty || '',
    department: course?.department || '',
    semester: course?.semester || '',
    schedule: course?.schedule || ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Course Name
        </label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
          className="mt-1 input-field"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Course Code
        </label>
        <input
          type="text"
          name="code"
          value={formData.code}
          onChange={handleChange}
          required
          className="mt-1 input-field"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Description
        </label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows="3"
          className="mt-1 input-field"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Credits
          </label>
          <input
            type="number"
            name="credits"
            value={formData.credits}
            onChange={handleChange}
            required
            min="1"
            max="6"
            className="mt-1 input-field"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Semester
          </label>
          <input
            type="number"
            name="semester"
            value={formData.semester}
            onChange={handleChange}
            required
            min="1"
            max="8"
            className="mt-1 input-field"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Department
        </label>
        <input
          type="text"
          name="department"
          value={formData.department}
          onChange={handleChange}
          required
          className="mt-1 input-field"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Faculty
        </label>
        <input
          type="text"
          name="faculty"
          value={formData.faculty}
          onChange={handleChange}
          required
          className="mt-1 input-field"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Schedule
        </label>
        <input
          type="text"
          name="schedule"
          value={formData.schedule}
          onChange={handleChange}
          placeholder="e.g., Mon, Wed 9:00-10:30 AM"
          className="mt-1 input-field"
        />
      </div>

      <div className="flex space-x-3">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 btn btn-primary"
        >
          {loading ? 'Saving...' : (course ? 'Update' : 'Create')}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 btn btn-secondary"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default CourseForm;
