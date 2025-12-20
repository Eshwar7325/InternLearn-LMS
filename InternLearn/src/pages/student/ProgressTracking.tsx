import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { progressService } from '../../services/progress.service';
import { certificateService } from '../../services/certificate.service';
import type { Course, CertificateCheck } from '../../types';
import ProgressBar from '../../components/ProgressBar';
import { Award, BookOpen, TrendingUp, Download } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProgressTracking() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [certificateStatus, setCertificateStatus] = useState<Record<string, CertificateCheck>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [downloading, setDownloading] = useState<string | null>(null);

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      const data = await progressService.getMyProgress();
      setCourses(data);
      
      // Check certificate eligibility for completed courses
      const completedCourses = data.filter(c => c.isCompleted);
      for (const course of completedCourses) {
        try {
          const status = await certificateService.checkEligibility(course.id);
          setCertificateStatus(prev => ({ ...prev, [course.id]: status }));
        } catch (error) {
          // Ignore errors
        }
      }
    } catch (error) {
      toast.error('Failed to load progress');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadCertificate = async (courseId: string) => {
    setDownloading(courseId);
    try {
      const blob = await certificateService.downloadCertificate(courseId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `certificate-${courseId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('Certificate downloaded!');
    } catch (error) {
      toast.error('Failed to download certificate');
    } finally {
      setDownloading(null);
    }
  };

  const totalChapters = courses.reduce((sum, c) => sum + (c.totalChapters || 0), 0);
  const completedChapters = courses.reduce((sum, c) => sum + (c.completedChapters || 0), 0);
  const completedCourses = courses.filter(c => c.isCompleted).length;
  const overallProgress = totalChapters > 0 ? Math.round((completedChapters / totalChapters) * 100) : 0;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Progress</h1>
        <p className="text-gray-500 mt-1">Track your learning journey and download certificates</p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <BookOpen className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Courses</p>
              <p className="text-2xl font-bold text-gray-900">{courses.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <Award className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Completed</p>
              <p className="text-2xl font-bold text-gray-900">{completedCourses}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-purple-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Chapters Done</p>
              <p className="text-2xl font-bold text-gray-900">{completedChapters}/{totalChapters}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Overall Progress</p>
              <p className="text-2xl font-bold text-gray-900">{overallProgress}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Course Progress List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Course Progress Details</h2>
        </div>
        
        {courses.length === 0 ? (
          <div className="p-12 text-center">
            <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900">No courses yet</h3>
            <p className="text-gray-500 mt-2">Enroll in courses to track your progress here.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {courses.map((course) => (
              <div key={course.id} className="p-6">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="font-semibold text-gray-900">{course.title}</h3>
                      {course.isCompleted ? (
                        <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                          Completed
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs font-medium rounded-full">
                          In Progress
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mb-3 line-clamp-1">{course.description}</p>
                    <div className="flex items-center space-x-4">
                      <div className="flex-1 max-w-md">
                        <ProgressBar 
                          percentage={course.progressPercentage || 0} 
                          showLabel={false} 
                          size="sm"
                        />
                      </div>
                      <span className="text-sm text-gray-600">
                        {course.completedChapters}/{course.totalChapters} chapters ({course.progressPercentage}%)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Link
                      to={`/student/courses/${course.id}`}
                      className="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors text-sm font-medium"
                    >
                      View Course
                    </Link>
                    
                    {course.isCompleted && certificateStatus[course.id]?.isEligible && (
                      <button
                        onClick={() => handleDownloadCertificate(course.id)}
                        disabled={downloading === course.id}
                        className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium disabled:opacity-50"
                      >
                        {downloading === course.id ? (
                          <>
                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Downloading...
                          </>
                        ) : (
                          <>
                            <Download className="h-4 w-4 mr-2" />
                            Certificate
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
