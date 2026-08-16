import api from './api';
import { ATTENDANCE_THRESHOLDS } from '../utils/constants';

export const aiService = {
  // Predict attendance shortage for students
  predictAttendanceShortage: async (studentIds) => {
    const response = await api.post('/ai/predict-shortage', { studentIds });
    return response.data;
  },

  // Get students at risk of shortage
  getAtRiskStudents: async (filters = {}) => {
    const response = await api.get('/ai/at-risk-students', { params: filters });
    return response.data;
  },

  // Generate attendance report with AI insights
  generateAttendanceReport: async (courseId, timeRange) => {
    const response = await api.post('/ai/attendance-report', {
      courseId,
      timeRange
    });
    return response.data;
  },

  // Get attendance trends and predictions
  getAttendanceTrends: async (studentId, courseId) => {
    const response = await api.get(`/ai/trends/${studentId}/${courseId}`);
    return response.data;
  },

  // Client-side attendance analysis (fallback)
  analyzeAttendanceLocally: (attendanceRecords) => {
    const analysis = {
      totalClasses: attendanceRecords.length,
      presentCount: attendanceRecords.filter(r => r.status === 'present').length,
      absentCount: attendanceRecords.filter(r => r.status === 'absent').length,
      lateCount: attendanceRecords.filter(r => r.status === 'late').length,
      percentage: 0,
      riskLevel: 'low',
      recommendations: []
    };

    // Calculate percentage
    const attendedClasses = analysis.presentCount + analysis.lateCount;
    analysis.percentage = Math.round((attendedClasses / analysis.totalClasses) * 100);

    // Determine risk level
    if (analysis.percentage < ATTENDANCE_THRESHOLDS.CRITICAL) {
      analysis.riskLevel = 'critical';
      analysis.recommendations = [
        'Immediate intervention required',
        'Schedule meeting with academic advisor',
        'Consider medical leave if applicable'
      ];
    } else if (analysis.percentage < ATTENDANCE_THRESHOLDS.WARNING) {
      analysis.riskLevel = 'high';
      analysis.recommendations = [
        'Attend all remaining classes',
        'Consider makeup classes if available',
        'Monitor attendance closely'
      ];
    } else if (analysis.percentage < ATTENDANCE_THRESHOLDS.GOOD) {
      analysis.riskLevel = 'medium';
      analysis.recommendations = [
        'Maintain consistent attendance',
        'Avoid unnecessary absences'
      ];
    } else {
      analysis.riskLevel = 'low';
      analysis.recommendations = [
        'Keep up the good work',
        'Maintain current attendance pattern'
      ];
    }

    return analysis;
  },

  // Predict future attendance based on trends
  predictFutureAttendance: (attendanceRecords, remainingClasses) => {
    if (attendanceRecords.length < 3) {
      return {
        predictedPercentage: null,
        confidence: 'low',
        message: 'Insufficient data for prediction'
      };
    }

    // Simple trend analysis
    const recentRecords = attendanceRecords.slice(-5);
    const recentTrend = recentRecords.filter(r => r.status === 'present').length / recentRecords.length;
    
    let predictedAttendance = 0;
    let confidence = 'medium';
    
    if (recentTrend >= 0.9) {
      predictedAttendance = Math.min(95, attendanceRecords.filter(r => r.status === 'present').length / attendanceRecords.length * 100 + 10);
      confidence = 'high';
    } else if (recentTrend >= 0.7) {
      predictedAttendance = attendanceRecords.filter(r => r.status === 'present').length / attendanceRecords.length * 100;
    } else {
      predictedAttendance = Math.max(0, attendanceRecords.filter(r => r.status === 'present').length / attendanceRecords.length * 100 - 15);
      confidence = 'low';
    }

    return {
      predictedPercentage: Math.round(predictedAttendance),
      confidence,
      message: `Based on recent attendance patterns, you're predicted to achieve ${Math.round(predictedAttendance)}% attendance`
    };
  }
};
