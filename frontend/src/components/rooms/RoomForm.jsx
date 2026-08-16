import React from 'react';

const RoomForm = ({ 
  room, 
  onSubmit, 
  onCancel, 
  loading = false 
}) => {
  const [formData, setFormData] = React.useState({
    name: room?.name || '',
    building: room?.building || '',
    floor: room?.floor || '',
    capacity: room?.capacity || '',
    type: room?.type || 'Classroom',
    equipment: room?.equipment || '',
    status: room?.status || 'Available'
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
          Room Name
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
          Building
        </label>
        <input
          type="text"
          name="building"
          value={formData.building}
          onChange={handleChange}
          required
          className="mt-1 input-field"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Floor
          </label>
          <input
            type="number"
            name="floor"
            value={formData.floor}
            onChange={handleChange}
            required
            min="1"
            className="mt-1 input-field"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Capacity
          </label>
          <input
            type="number"
            name="capacity"
            value={formData.capacity}
            onChange={handleChange}
            required
            min="1"
            className="mt-1 input-field"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Room Type
        </label>
        <select
          name="type"
          value={formData.type}
          onChange={handleChange}
          className="mt-1 input-field"
        >
          <option value="Classroom">Classroom</option>
          <option value="Lab">Laboratory</option>
          <option value="Lecture Hall">Lecture Hall</option>
          <option value="Seminar Room">Seminar Room</option>
          <option value="Conference Room">Conference Room</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Equipment
        </label>
        <textarea
          name="equipment"
          value={formData.equipment}
          onChange={handleChange}
          rows="2"
          placeholder="e.g., Projector, Whiteboard, Computer"
          className="mt-1 input-field"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Status
        </label>
        <select
          name="status"
          value={formData.status}
          onChange={handleChange}
          className="mt-1 input-field"
        >
          <option value="Available">Available</option>
          <option value="Occupied">Occupied</option>
          <option value="Maintenance">Maintenance</option>
        </select>
      </div>

      <div className="flex space-x-3">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 btn btn-primary"
        >
          {loading ? 'Saving...' : (room ? 'Update' : 'Create')}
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

export default RoomForm;
