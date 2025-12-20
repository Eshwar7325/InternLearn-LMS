import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  GraduationCap, 
  LogOut, 
  User, 
  BookOpen, 
  LayoutDashboard,
  Users,
  Menu,
  X
} from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    switch (user.role) {
      case 'admin': return '/admin';
      case 'mentor': return '/mentor';
      case 'student': return '/student';
      default: return '/';
    }
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to={getDashboardLink()} className="flex items-center space-x-2">
              <GraduationCap className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold text-gray-900">InternLearn</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated && user ? (
              <>
                <Link
                  to={getDashboardLink()}
                  className="flex items-center px-3 py-2 text-gray-600 hover:text-blue-600 transition-colors"
                >
                  <LayoutDashboard className="h-5 w-5 mr-1" />
                  Dashboard
                </Link>

                {user.role === 'student' && (
                  <>
                    <Link
                      to="/student/courses"
                      className="flex items-center px-3 py-2 text-gray-600 hover:text-blue-600 transition-colors"
                    >
                      <BookOpen className="h-5 w-5 mr-1" />
                      My Courses
                    </Link>
                    <Link
                      to="/student/progress"
                      className="flex items-center px-3 py-2 text-gray-600 hover:text-blue-600 transition-colors"
                    >
                      <User className="h-5 w-5 mr-1" />
                      Progress
                    </Link>
                  </>
                )}

                {user.role === 'mentor' && (
                  <Link
                    to="/mentor/courses"
                    className="flex items-center px-3 py-2 text-gray-600 hover:text-blue-600 transition-colors"
                  >
                    <BookOpen className="h-5 w-5 mr-1" />
                    My Courses
                  </Link>
                )}

                {user.role === 'admin' && (
                  <Link
                    to="/admin/users"
                    className="flex items-center px-3 py-2 text-gray-600 hover:text-blue-600 transition-colors"
                  >
                    <Users className="h-5 w-5 mr-1" />
                    Users
                  </Link>
                )}

                <div className="flex items-center space-x-3 ml-4 pl-4 border-l border-gray-200">
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-700">{user.name}</p>
                    <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center px-3 py-2 text-gray-600 hover:text-red-600 transition-colors"
                    title="Logout"
                  >
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-gray-600 hover:text-blue-600 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-600 hover:text-gray-900"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden pb-4">
            {isAuthenticated && user ? (
              <div className="space-y-2">
                <Link
                  to={getDashboardLink()}
                  onClick={() => setIsMenuOpen(false)}
                  className="block px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  Dashboard
                </Link>
                {user.role === 'student' && (
                  <>
                    <Link
                      to="/student/courses"
                      onClick={() => setIsMenuOpen(false)}
                      className="block px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                    >
                      My Courses
                    </Link>
                    <Link
                      to="/student/progress"
                      onClick={() => setIsMenuOpen(false)}
                      className="block px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                    >
                      Progress
                    </Link>
                  </>
                )}
                {user.role === 'mentor' && (
                  <Link
                    to="/mentor/courses"
                    onClick={() => setIsMenuOpen(false)}
                    className="block px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                  >
                    My Courses
                  </Link>
                )}
                {user.role === 'admin' && (
                  <Link
                    to="/admin/users"
                    onClick={() => setIsMenuOpen(false)}
                    className="block px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                  >
                    Users
                  </Link>
                )}
                <button
                  onClick={() => {
                    handleLogout();
                    setIsMenuOpen(false);
                  }}
                  className="block w-full text-left px-3 py-2 text-red-600 hover:bg-gray-100 rounded-lg"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <Link
                  to="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="block px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsMenuOpen(false)}
                  className="block px-3 py-2 text-blue-600 hover:bg-gray-100 rounded-lg"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
