import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const HomePage = () => {

  const navigate = useNavigate();

  const apiUrl = import.meta.env.VITE_API_URL;
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check if user is authenticated by looking for the ID token
    const idToken = localStorage.getItem('idToken');
    console.log('idToken', idToken);
    setIsAuthenticated(!!idToken);
  }, []);

    const getTodos = async () => {
    try {
      const res = await fetch(`${apiUrl}/todos`, {
        credentials: 'include'
      })
      const todos = await res.json()
      console.log('todos', todos);
    } catch {
    }
  }

  const handleLogin = () => {
    fetch(`${apiUrl}/login`, { credentials: 'include' })
      .then(res => res.json())
      .then(data => window.location.href = data.congnitoLoginURL)
      .catch(console.error);
  };

//   const handleLogout = () => {
//     const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
//     localStorage.removeItem('idToken');
//     window.location.href = `${apiUrl}/logout`;
//   };

const handleLogout = async () => {
    try {
        console.log('hello');
      const r = await fetch(`${apiUrl}/logout`, {
        method: 'POST',
        credentials: 'include',
      });
      const { logoutUrl } = await r.json();
      console.log('logoutUrl', logoutUrl);

      // Step out to Cognito /logout to end Hosted UI session, then you'll land on LOGOUT_URI
       localStorage.clear('idToken')
      window.location.href = logoutUrl;

    } catch (e) {
      console.error('Logout failed', e);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* ============================== */}
      {/* Navigation Bar */}
      {/* ============================== */}
      <nav className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <span className="text-2xl font-bold text-blue-600">StreamCraft</span>
            </div>
            <div className="flex items-center">
              {isAuthenticated ? (
                <div className="flex items-center space-x-4">
                  <button className="text-gray-700 hover:text-blue-600 transition duration-300">
                    Profile
                  </button>
                  <button
                    onClick={handleLogout}
                    className="bg-red-500 text-white px-6 py-2 rounded-md hover:bg-red-600 transition duration-300"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleLogin}
                  className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition duration-300"
                >
                  Sign In
                </button>
              )}
            </div>
            <button onClick={getTodos}>Fetch Todos</button>
      <br />
          </div>
        </div>
      </nav>

      {/* ============================== */}
      {/* Hero Section */}
      {/* ============================== */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 sm:text-5xl md:text-6xl">
            Real-Time Video Recording & Streaming Platform
          </h1>
        </div>
        <p className="mt-3 max-w-md mx-auto text-base text-gray-500 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl text-center">
          Record, stream, and share your content with enterprise-grade quality using our serverless platform.
        </p>

        {/* ============================== */}
        {/* Features Section */}
        {/* ============================== */}
        <div className="mt-20">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="p-6 bg-white rounded-lg shadow-md">
              <h3 className="text-lg font-medium text-gray-900">Browser-Based Recording</h3>
              <p className="mt-2 text-gray-600">
                Capture screen and audio directly in your browser using cutting-edge MediaRecorder API.
              </p>
            </div>
            <div className="p-6 bg-white rounded-lg shadow-md">
              <h3 className="text-lg font-medium text-gray-900">Real-Time Processing</h3>
              <p className="mt-2 text-gray-600">
                Automatic transcoding to multiple quality levels (480p, 720p, 1080p) using AWS Lambda.
              </p>
            </div>
            <div className="p-6 bg-white rounded-lg shadow-md">
              <h3 className="text-lg font-medium text-gray-900">Adaptive Streaming</h3>
              <p className="mt-2 text-gray-600">
                HLS format ensures smooth playback with adaptive bitrate streaming across devices.
              </p>
            </div>
          </div>
        </div>

        {/* ============================== */}
        {/* Technology Stack */}
        {/* ============================== */}
        <div className="mt-20">
          <h2 className="text-3xl font-bold text-center text-gray-900">Powered by AWS</h2>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900">Amazon S3</h3>
              <p className="mt-2 text-gray-600">Reliable and scalable storage for your video content</p>
            </div>
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900">AWS Lambda</h3>
              <p className="mt-2 text-gray-600">Serverless transcoding with FFmpeg integration</p>
            </div>
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900">HLS Streaming</h3>
              <p className="mt-2 text-gray-600">Professional-grade video delivery protocol</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;