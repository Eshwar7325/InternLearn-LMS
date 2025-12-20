import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { courseService } from '../../services/course.service';
import type { Course, Chapter } from '../../types';
import Modal from '../../components/Modal';
import { 
  ArrowLeft, 
  Plus, 
  Edit, 
  Trash2, 
  GripVertical,
  PlayCircle,
  Image as ImageIcon,
  Users
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function CourseDetail() {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  
  const [course, setCourse] = useState<Course | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [chapterModal, setChapterModal] = useState<{ isOpen: boolean; chapter: Chapter | null }>({
    isOpen: false,
    chapter: null
  });
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; chapter: Chapter | null }>({
    isOpen: false,
    chapter: null
  });
  
  // Form state
  const [chapterTitle, setChapterTitle] = useState('');
  const [chapterDescription, setChapterDescription] = useState('');
  const [chapterImageUrl, setChapterImageUrl] = useState('');
  const [chapterVideoUrl, setChapterVideoUrl] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (courseId) {
      loadCourse();
    }
  }, [courseId]);

  const loadCourse = async () => {
    try {
      const [coursesData, chaptersData] = await Promise.all([
        courseService.getMyCourses(),
        courseService.getChapters(courseId!)
      ]);
      
      const foundCourse = coursesData.find(c => c.id === courseId);
      if (!foundCourse) {
        toast.error('Course not found');
        navigate('/mentor/courses');
        return;
      }
      
      setCourse(foundCourse);
      setChapters(chaptersData);
    } catch (error) {
      toast.error('Failed to load course');
      navigate('/mentor/courses');
    } finally {
      setIsLoading(false);
    }
  };

  const openChapterModal = (chapter: Chapter | null = null) => {
    if (chapter) {
      setChapterTitle(chapter.title);
      setChapterDescription(chapter.description);
      setChapterImageUrl(chapter.image_url || '');
      setChapterVideoUrl(chapter.video_url || '');
    } else {
      setChapterTitle('');
      setChapterDescription('');
      setChapterImageUrl('');
      setChapterVideoUrl('');
    }
    setChapterModal({ isOpen: true, chapter });
  };

  const closeChapterModal = () => {
    setChapterModal({ isOpen: false, chapter: null });
    setChapterTitle('');
    setChapterDescription('');
    setChapterImageUrl('');
    setChapterVideoUrl('');
  };

  const handleSaveChapter = async () => {
    if (!chapterTitle.trim()) {
      toast.error('Chapter title is required');
      return;
    }

    setIsSaving(true);
    try {
      const chapterData = {
        title: chapterTitle,
        description: chapterDescription,
        image_url: chapterImageUrl || undefined,
        video_url: chapterVideoUrl || undefined
      };

      if (chapterModal.chapter) {
        await courseService.updateChapter(courseId!, chapterModal.chapter.id, chapterData);
        toast.success('Chapter updated successfully');
      } else {
        await courseService.addChapter(courseId!, chapterData);
        toast.success('Chapter added successfully');
      }
      
      closeChapterModal();
      loadCourse();
    } catch (error) {
      toast.error('Failed to save chapter');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteChapter = async () => {
    if (!deleteModal.chapter) return;

    setIsDeleting(true);
    try {
      await courseService.deleteChapter(courseId!, deleteModal.chapter.id);
      toast.success('Chapter deleted successfully');
      setDeleteModal({ isOpen: false, chapter: null });
      loadCourse();
    } catch (error) {
      toast.error('Failed to delete chapter');
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!course) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/mentor/courses')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-5 w-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{course.title}</h1>
            <p className="text-gray-500 line-clamp-1">{course.description}</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <Link
            to={`/mentor/courses/${courseId}/students`}
            className="flex items-center px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Users className="h-5 w-5 mr-2" />
            Students
          </Link>
          <Link
            to={`/mentor/courses/${courseId}/edit`}
            className="flex items-center px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Edit className="h-5 w-5 mr-2" />
            Edit
          </Link>
        </div>
      </div>

      {/* Chapters Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Chapters</h2>
            <p className="text-sm text-gray-500">{chapters.length} chapters</p>
          </div>
          <button
            onClick={() => openChapterModal()}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-5 w-5 mr-2" />
            Add Chapter
          </button>
        </div>

        {chapters.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">No chapters yet</h3>
            <p className="text-gray-500 mt-2">Add your first chapter to get started.</p>
            <button
              onClick={() => openChapterModal()}
              className="inline-flex items-center mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-5 w-5 mr-2" />
              Add Chapter
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {chapters.map((chapter, index) => (
              <div
                key={chapter.id}
                className="p-4 flex items-center space-x-4 hover:bg-gray-50 transition-colors"
              >
                <div className="shrink-0 text-gray-400">
                  <GripVertical className="h-5 w-5" />
                </div>
                <div className="shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <span className="text-blue-600 font-semibold">{index + 1}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-gray-900 truncate">{chapter.title}</h4>
                  <div className="flex items-center space-x-3 mt-1">
                    {chapter.video_url && (
                      <span className="flex items-center text-xs text-gray-500">
                        <PlayCircle className="h-3 w-3 mr-1" />
                        Video
                      </span>
                    )}
                    {chapter.image_url && (
                      <span className="flex items-center text-xs text-gray-500">
                        <ImageIcon className="h-3 w-3 mr-1" />
                        Image
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => openChapterModal(chapter)}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Edit chapter"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setDeleteModal({ isOpen: true, chapter })}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete chapter"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Chapter Modal */}
      <Modal
        isOpen={chapterModal.isOpen}
        onClose={closeChapterModal}
        title={chapterModal.chapter ? 'Edit Chapter' : 'Add New Chapter'}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title *
            </label>
            <input
              type="text"
              value={chapterTitle}
              onChange={(e) => setChapterTitle(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Chapter title"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              value={chapterDescription}
              onChange={(e) => setChapterDescription(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder="Chapter description"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Image URL
            </label>
            <input
              type="url"
              value={chapterImageUrl}
              onChange={(e) => setChapterImageUrl(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="https://example.com/image.jpg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Video URL
            </label>
            <input
              type="url"
              value={chapterVideoUrl}
              onChange={(e) => setChapterVideoUrl(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="YouTube, Vimeo, or Drive link"
            />
            <p className="text-xs text-gray-500 mt-1">
              Supports YouTube, Vimeo, or Google Drive links
            </p>
          </div>
        </div>

        <div className="flex justify-end space-x-3 mt-6">
          <button
            onClick={closeChapterModal}
            className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSaveChapter}
            disabled={isSaving}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {isSaving ? 'Saving...' : chapterModal.chapter ? 'Update Chapter' : 'Add Chapter'}
          </button>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, chapter: null })}
        title="Delete Chapter"
      >
        <p className="text-gray-600 mb-6">
          Are you sure you want to delete "{deleteModal.chapter?.title}"? This action cannot be undone.
        </p>
        <div className="flex justify-end space-x-3">
          <button
            onClick={() => setDeleteModal({ isOpen: false, chapter: null })}
            className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleDeleteChapter}
            disabled={isDeleting}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
          >
            {isDeleting ? 'Deleting...' : 'Delete Chapter'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
