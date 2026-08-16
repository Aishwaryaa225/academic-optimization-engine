import React, { useState, useEffect } from 'react';
import { Calendar, Users, Search, Filter, Clock, CheckCircle, X, AlertCircle, TrendingUp } from 'lucide-react';

const Attendance = () => {
  const [attendance, setAttendance] = useState([
    {
      id: 1,
      studentName: 'John Doe',
      studentId: 'STU001',
      courseCode: 'CS101',
      courseName: 'Computer Science Fundamentals',
      date: '2024-03-15',
      time: '09:00 AM',
      room: 'Room A201',
      status: 'present'
    },
    {
      id: 2,
      studentName: 'Jane Smith',
      studentId: 'STU002',
      courseCode: 'CS101',
      courseName: 'Computer Science Fundamentals',
      date: '2024-03-15',
      time: '09:00 AM',
      room: 'Room A201',
      status: 'late'
    },
    {
      id: 3,
      studentName: 'Mike Johnson',
      studentId: 'STU003',
      courseCode: 'CS201',
      courseName: 'Data Structures & Algorithms',
      date: '2024-03-15',
      time: '10:30 AM',
      room: 'Room B105',
      status: 'absent'
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [showMarkModal, setShowMarkModal] = useState(false);
  const [selectedStudents, setSelectedStudents] = useState([]);

  const courses = [
    { code: 'CS101', name: 'Computer Science Fundamentals' },
    { code: 'CS201', name: 'Data Structures & Algorithms' },
    { code: 'CS301', name: 'Machine Learning' }
  ];

  const filteredAttendance = attendance.filter(record => {
    const matchesSearch = record.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         record.courseCode.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCourse = selectedCourse === 'all' || record.courseCode === selectedCourse;
    const matchesStatus = selectedStatus === 'all' || record.status === selectedStatus;
    return matchesSearch && matchesCourse && matchesStatus;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'present': return 'text-green-600 bg-green-100';
      case 'late': return 'text-yellow-600 bg-yellow-100';
      case 'absent': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'present': return <CheckCircle className="w-4 h-4" />;
      case 'late': return <Clock className="w-4 h-4" />;
      case 'absent': return <AlertCircle className="w-4 h-4" />;
      default: return <X className="w-4 h-4" />;
    }
  };

  const toggleStudentSelection = (studentId) => {
    setSelectedStudents(prev => 
      prev.includes(studentId) 
        ? prev.filter(id => id !== studentId)
        : prev.concat(studentId)
    );
  };

  const handleMarkAttendance = () => {
    alert(`Marking ${selectedStudents.length} students as present`);
    setShowMarkModal(false);
    setSelectedStudents([]);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="card">
        <div className="card-header">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold flex items-center">
                <Calendar className="w-6 h-6 mr-2" />
                Attendance Management
              </h2>
              <p className="text-white/80 mt-1">Track and manage student attendance records</p>
            </div>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-[#800020]">95%</div>
            <div className="text-sm text-gray-600">Average Attendance</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">142</div>
            <div className="text-sm text-gray-600">Total Students</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-600">8</div>
            <div className="text-sm text-gray-600">Late Today</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-red-600">3</div>
            <div className="text-sm text-gray-600">Absent Today</div>
          </div>
        </div>

        {/* Controls */}
        <div className="p-6 border-t border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search students..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="form-input pl-10 w-64"
                />
              </div>

              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="form-input w-48"
              >
                <option value="all">All Courses</option>
                {courses.map(course => (
                  <option key={course.code} value={course.code}>{course.name}</option>
                ))}
              </select>

              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="form-input w-48"
              >
                <option value="all">All Status</option>
                <option value="present">Present</option>
                <option value="late">Late</option>
                <option value="absent">Absent</option>
              </select>
            </div>

            <div className="text-sm text-gray-500">
              {filteredAttendance.length} attendance records found
            </div>
          </div>
        </div>

        {/* Attendance Table */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-xl font-semibold">Attendance Records</h3>
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5" />
              <span className="text-white/80">{filteredAttendance.length} records found</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="table">
              <thead className="table-header">
                <tr>
                  <th className="px-6 py-3 text-left">
                    <input
                      type="checkbox"
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedStudents(filteredAttendance.map(a => a.studentId));
                        } else {
                          setSelectedStudents([]);
                        }
                      }}
                      className="rounded border-gray-300 text-[#800020] focus:ring-[#800020]"
                    />
                  </th>
                  <th className="px-6 py-3 text-left">Student ID</th>
                  <th className="px-6 py-3 text-left">Name</th>
                  <th className="px-6 py-3 text-left">Course</th>
                  <th className="px-6 py-3 text-left">Date</th>
                  <th className="px-6 py-3 text-left">Time</th>
                  <th className="px-6 py-3 text-left">Room</th>
                  <th className="px-6 py-3 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredAttendance.map((record) => (
                  <tr key={record.id} className="table-row">
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedStudents.includes(record.studentId)}
                        onChange={() => toggleStudentSelection(record.studentId)}
                        className="rounded border-gray-300 text-[#800020] focus:ring-[#800020]"
                      />
                    </td>
                    <td className="px-6 py-4 font-medium">{record.studentId}</td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-medium">{record.courseCode}</div>
                        <div className="text-sm text-gray-500">{record.courseName}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">{record.date}</td>
                    <td className="px-6 py-4">{record.time}</td>
                    <td className="px-6 py-4">{record.room}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(record.status)}`}>
                        {getStatusIcon(record.status)}
                        <span className="ml-2 capitalize">{record.status}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mark Attendance Modal */}
        {showMarkModal && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="card-header">
                <h3 className="text-xl font-semibold">Mark Attendance</h3>
                <p className="text-white/80 mt-1">
                  {selectedStudents.length} students selected
                </p>
              </div>
              
              <div className="p-6 space-y-4">
                <div>
                  <label className="form-label">Attendance Status</label>
                  <select
                    value="present"
                    onChange={(e) => setAttendanceStatus(e.target.value)}
                    className="form-input"
                  >
                    <option value="present">Present</option>
                    <option value="late">Late</option>
                    <option value="absent">Absent</option>
                  </select>
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowMarkModal(false)}
                    className="btn btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleMarkAttendance}
                    className="btn btn-primary flex-1"
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Mark Present
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Attendance;
