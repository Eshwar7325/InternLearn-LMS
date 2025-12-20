import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { courseService } from '../../services/course.service';
import { progressService } from '../../services/progress.service';
import { certificateService } from '../../services/certificate.service';
import type { Chapter, CertificateCheck } from '../../types';
import ProgressBar from '../../components/ProgressBar';
import { 
  ArrowLeft, 
  PlayCircle, 
  CheckCircle, 
  Lock, 
  Image as ImageIcon,
  Award,
  ChevronRight
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function CourseViewer() {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCompleting, setIsCompleting] = useState(false);
  const [certificateInfo, setCertificateInfo] = useState<CertificateCheck | null>(null);

  useEffect(() => {
    if (courseId) {
      loadChapters();
      checkCertificate();
    }
  }, [courseId]);

  const loadChapters = async () => {
    try {
      const data = await courseService.getChapters(courseId!);
      setChapters(data);
      
      // Select first accessible incomplete chapter or first chapter
      const firstAccessible = data.find(c => c.is_accessible && !c.is_completed) || data[0];
      if (firstAccessible) {
        setSelectedChapter(firstAccessible);
      }
    } catch (error) {
      toast.error('Failed to load course chapters');
      navigate('/student/courses');
    } finally {
      setIsLoading(false);
    }
  };

  const checkCertificate = async () => {
    try {
      const info = await certificateService.checkEligibility(courseId!);
      setCertificateInfo(info);
    } catch (error) {
      // Ignore certificate check errors
    }
  };

  const handleCompleteChapter = async () => {
    if (!selectedChapter || selectedChapter.is_completed || !selectedChapter.is_accessible) return;
    
    setIsCompleting(true);
    try {
      await progressService.completeChapter(selectedChapter.id);
      toast.success('Chapter completed!');
      
      // Reload chapters to get updated progress
      await loadChapters();
      await checkCertificate();
    } catch (error: unknown) {
      const errorMessage = (error as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to complete chapter';
      toast.error(errorMessage);
    } finally {
      setIsCompleting(false);
    }
  };

  const handleDownloadCertificate = async () => {
    try {
      const blob = await certificateService.downloadCertificate(courseId!);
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
    }
  };

  const completedCount = chapters.filter(c => c.is_completed).length;
  const progressPercentage = chapters.length > 0 
    ? Math.round((completedCount / chapters.length) * 100) 
    : 0;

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
          <Link
            to="/student/courses"
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-5 w-5 text-gray-600" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Course Content</h1>
            <p className="text-gray-500">{completedCount} of {chapters.length} chapters completed</p>
          </div>
        </div>
        
        {certificateInfo?.isEligible && (
          <button
            onClick={handleDownloadCertificate}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Award className="h-5 w-5 mr-2" />
            Download Certificate
          </button>
        )}
      </div>

      {/* Progress Bar */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-2">
          <span className="font-medium text-gray-700">Course Progress</span>
          <span className="text-sm text-gray-500">{progressPercentage}%</span>
        </div>
        <ProgressBar percentage={progressPercentage} showLabel={false} size="lg" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chapter List */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Chapters</h2>
            </div>
            <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
              {chapters.map((chapter, index) => (
                <button
                  key={chapter.id}
                  onClick={() => chapter.is_accessible && setSelectedChapter(chapter)}
                  disabled={!chapter.is_accessible}
                  className={`w-full p-4 text-left flex items-center space-x-3 transition-colors ${
                    selectedChapter?.id === chapter.id
                      ? 'bg-blue-50 border-l-4 border-blue-600'
                      : chapter.is_accessible
                      ? 'hover:bg-gray-50'
                      : 'opacity-50 cursor-not-allowed'
                  }`}
                >
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                    chapter.is_completed
                      ? 'bg-green-100 text-green-600'
                      : chapter.is_accessible
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-gray-100 text-gray-400'
                  }`}>
                    {chapter.is_completed ? (
                      <CheckCircle className="h-5 w-5" />
                    ) : chapter.is_accessible ? (
                      <span className="text-sm font-medium">{index + 1}</span>
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-medium truncate ${
                      selectedChapter?.id === chapter.id ? 'text-blue-600' : 'text-gray-900'
                    }`}>
                      {chapter.title}
                    </p>
                    {!chapter.is_accessible && (
                      <p className="text-xs text-gray-400">Complete previous chapter first</p>
                    )}
                  </div>
                  {chapter.is_accessible && (
                    <ChevronRight className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Chapter Content */}
        <div className="lg:col-span-2">
          {selectedChapter ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              {/* Video Section */}
              {selectedChapter.video_url && (
                <div className="aspect-video bg-gray-900">
                  {selectedChapter.video_url.includes('youtube.com') || selectedChapter.video_url.includes('youtu.be') ? (
                    <iframe
                      src={getYouTubeEmbedUrl(selectedChapter.video_url)}
                      className="w-full h-full"
                      allowFullScreen
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    />
                  ) : selectedChapter.video_url.includes('vimeo.com') ? (
                    <iframe
                      src={getVimeoEmbedUrl(selectedChapter.video_url)}
                      className="w-full h-full"
                      allowFullScreen
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <a
                        href={selectedChapter.video_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center space-x-2 text-white hover:text-blue-400"
                      >
                        <PlayCircle className="h-12 w-12" />
                        <span>Open Video</span>
                      </a>
                    </div>
                  )}
                </div>
              )}

              {/* Image Section */}
              {selectedChapter.image_url && (
                <div className="p-4 border-b border-gray-100">
                  <img
                    src={selectedChapter.image_url}
                    alt={selectedChapter.title}
                    className="w-full max-h-80 object-contain rounded-lg bg-gray-50"
                  />
                </div>
              )}

              {/* Content */}
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900">{selectedChapter.title}</h2>
                  {selectedChapter.is_completed && (
                    <span className="flex items-center px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Completed
                    </span>
                  )}
                </div>
                
                <p className="text-gray-600 whitespace-pre-wrap">{selectedChapter.description}</p>

                {/* Complete Button */}
                {selectedChapter.is_accessible && !selectedChapter.is_completed && (
                  <div className="mt-6 pt-6 border-t border-gray-100">
                    <button
                      onClick={handleCompleteChapter}
                      disabled={isCompleting}
                      className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center"
                    >
                      {isCompleting ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Marking Complete...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="h-5 w-5 mr-2" />
                          Mark as Complete
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl p-12 shadow-sm border border-gray-100 text-center">
              <ImageIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900">Select a chapter</h3>
              <p className="text-gray-500 mt-2">Choose a chapter from the list to view its content</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Helper functions to convert video URLs to embed URLs
function getYouTubeEmbedUrl(url: string): string {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  const videoId = match && match[2].length === 11 ? match[2] : null;
  return videoId ? `https://www.youtube.com/embed/${videoId}` : url;
}

function getVimeoEmbedUrl(url: string): string {
  const regExp = /vimeo\.com\/(\d+)/;
  const match = url.match(regExp);
  const videoId = match ? match[1] : null;
  return videoId ? `https://player.vimeo.com/video/${videoId}` : url;
}
