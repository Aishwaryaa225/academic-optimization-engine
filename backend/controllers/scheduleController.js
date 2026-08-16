// Mock schedule controller for now since we don't have a schedule model

// @desc   Get all schedules
// @route  GET /api/schedules
const getAllSchedules = async (req, res) => {
  try {
    // Mock data for now
    const mockSchedules = [
      {
        id: 1,
        courseCode: 'CS101',
        courseName: 'Computer Science Fundamentals',
        facultyName: 'Dr. John Smith',
        roomNumber: 'A201',
        dayOfWeek: 'Monday',
        startTime: '09:00',
        endTime: '10:30',
        semester: 'Fall 2024'
      },
      {
        id: 2,
        courseCode: 'CS201',
        courseName: 'Data Structures & Algorithms',
        facultyName: 'Dr. Sarah Johnson',
        roomNumber: 'B101',
        dayOfWeek: 'Tuesday',
        startTime: '14:00',
        endTime: '16:00',
        semester: 'Fall 2024'
      }
    ];
    
    res.json({ success: true, count: mockSchedules.length, data: mockSchedules });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Get schedule by ID
// @route  GET /api/schedules/:id
const getScheduleById = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Mock data
    const mockSchedule = {
      id: parseInt(id),
      courseCode: 'CS101',
      courseName: 'Computer Science Fundamentals',
      facultyName: 'Dr. John Smith',
      roomNumber: 'A201',
      dayOfWeek: 'Monday',
      startTime: '09:00',
      endTime: '10:30',
      semester: 'Fall 2024'
    };
    
    res.json({ success: true, data: mockSchedule });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Create new schedule
// @route  POST /api/schedules
const createSchedule = async (req, res) => {
  try {
    const { courseCode, courseName, facultyName, roomNumber, dayOfWeek, startTime, endTime, semester } = req.body;
    
    // Mock creation
    const newSchedule = {
      id: Date.now(),
      courseCode,
      courseName,
      facultyName,
      roomNumber,
      dayOfWeek,
      startTime,
      endTime,
      semester: semester || 'Fall 2024'
    };
    
    res.status(201).json({ success: true, data: newSchedule });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc   Update schedule
// @route  PUT /api/schedules/:id
const updateSchedule = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Mock update
    const updatedSchedule = {
      id: parseInt(id),
      ...req.body
    };
    
    res.json({ success: true, data: updatedSchedule });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc   Delete schedule
// @route  DELETE /api/schedules/:id
const deleteSchedule = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Mock deletion
    res.json({ success: true, message: 'Schedule deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Get schedules by faculty
// @route  GET /api/schedules/faculty/:facultyId
const getFacultySchedules = async (req, res) => {
  try {
    const { facultyId } = req.params;
    
    // Mock data
    const mockSchedules = [
      {
        id: 1,
        courseCode: 'CS101',
        courseName: 'Computer Science Fundamentals',
        facultyId: parseInt(facultyId),
        facultyName: 'Dr. John Smith',
        roomNumber: 'A201',
        dayOfWeek: 'Monday',
        startTime: '09:00',
        endTime: '10:30'
      }
    ];
    
    res.json({ success: true, count: mockSchedules.length, data: mockSchedules });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Get schedules by student
// @route  GET /api/schedules/student/:studentId
const getStudentSchedules = async (req, res) => {
  try {
    const { studentId } = req.params;
    
    // Mock data
    const mockSchedules = [
      {
        id: 1,
        courseCode: 'CS101',
        courseName: 'Computer Science Fundamentals',
        studentId: parseInt(studentId),
        facultyName: 'Dr. John Smith',
        roomNumber: 'A201',
        dayOfWeek: 'Monday',
        startTime: '09:00',
        endTime: '10:30'
      }
    ];
    
    res.json({ success: true, count: mockSchedules.length, data: mockSchedules });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getAllSchedules,
  getScheduleById,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  getFacultySchedules,
  getStudentSchedules
};
