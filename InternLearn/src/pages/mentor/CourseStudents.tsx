import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { courseService } from '../../services/course.service';
import type { StudentProgress, User } from '../../types';
import ProgressBar from '../../components/ProgressBar';
import Modal from '../../components/Modal';
import { ArrowLeft, Users, UserPlus, Search, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CourseStudents() {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  
  const [students, setStudents] = useState<StudentProgress[]>([]);
  const [allStudents, setAllStudents] = useState<User[]>([]);
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (courseId) {
      loadStudents();
    }
  }, [courseId]);

  const loadStudents = async () => {
    try {
      const data = await courseService.getCourseStudents(courseId!);
      setStudents(data);
    } catch (error) {
      toast.error('Failed to load students');
    } finally {
      setIsLoading(false);
    }
  };

  const loadAllStudents = async () => {
    try {
      const studentUsers = await courseService.getAllStudents();
      setAllStudents(studentUsers as User[]);
    } catch (error) {
      toast.error('Failed to load students list');
    }
  };

  const openAssignModal = async () => {
    setIsAssignModalOpen(true);
    await loadAllStudents();
    // Pre-select already enrolled students
    setSelectedStudents(students.map(s => s.id));
  };

  const toggleStudentSelection = (studentId: string) => {
    setSelectedStudents(prev => 
      prev.includes(studentId)
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleAssign = async () => {
    if (selectedStudents.length === 0) {
      toast.error('Please select at least one student');
      return;
    }

    setIsAssigning(true);
    try {
      await courseService.assignCourse(courseId!, selectedStudents);
      toast.success('Students assigned successfully');
      setIsAssignModalOpen(false);
      loadStudents();
    } catch (error) {
      toast.error('Failed to assign students');
    } finally {
      setIsAssigning(false);
    }
  };

  const enrolledIds = new Set(students.map(s => s.id));
  const filteredStudents = allStudents.filter(student =>
    student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate(`/mentor/courses/${courseId}`)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-5 w-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Enrolled Students</h1>
            <p className="text-gray-500">{students.length} students enrolled</p>
          </div>
        </div>
        <button
          onClick={openAssignModal}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <UserPlus className="h-5 w-5 mr-2" />
          Assign Students
        </button>
      </div>

      {/* Students List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {students.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900">No students enrolled</h3>
            <p className="text-gray-500 mt-2">Assign students to this course to get started.</p>
            <button
              onClick={openAssignModal}
              className="inline-flex items-center mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <UserPlus className="h-5 w-5 mr-2" />
              Assign Students
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Student</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Progress</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Chapters</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {students.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900">{student.name}</p>
                        <p className="text-sm text-gray-500">{student.email}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="w-40">
                        <ProgressBar 
                          percentage={student.progressPercentage} 
                          showLabel={false}
                          size="sm"
                        />
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-600">
                        {student.completedChapters} / {student.totalChapters}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {student.progressPercentage === 100 ? (
                        <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Completed
                        </span>
                      ) : student.progressPercentage > 0 ? (
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs font-medium rounded-full">
                          In Progress
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">
                          Not Started
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Assign Modal */}
      <Modal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        title="Assign Students"
      >
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search students..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-lg divide-y divide-gray-100">
            {filteredStudents.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                No students found
              </div>
            ) : (
              filteredStudents.map((student) => (
                <label
                  key={student.id}
                  className="flex items-center p-3 hover:bg-gray-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedStudents.includes(student.id)}
                    onChange={() => toggleStudentSelection(student.id)}
                    className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                  />
                  <div className="ml-3 flex-1">
                    <p className="text-sm font-medium text-gray-900">{student.name}</p>
                    <p className="text-xs text-gray-500">{student.email}</p>
                  </div>
                  {enrolledIds.has(student.id) && (
                    <span className="text-xs text-green-600 font-medium">Enrolled</span>
                  )}
                </label>
              ))
            )}
          </div>

          <p className="text-sm text-gray-500">
            {selectedStudents.length} student(s) selected
          </p>
        </div>

        <div className="flex justify-end space-x-3 mt-6">
          <button
            onClick={() => setIsAssignModalOpen(false)}
            className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleAssign}
            disabled={isAssigning}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {isAssigning ? 'Assigning...' : 'Assign Students'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
