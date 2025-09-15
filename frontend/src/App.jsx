// import { BrowserRouter, Routes, Route } from 'react-router-dom'
// import HomePage from './components/HomePage'
// import AuthCallback from './components/AuthCallback'

// function App() {
//   return (
//     <>
//       <BrowserRouter>
//         <Routes>
//           <Route path="/" element={<HomePage />} />
//           <Route path="/auth" element={<AuthCallback />} />
//         </Routes>
//       </BrowserRouter>
//     </>
//   )
// }

// export default App


import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './components/HomePage2';
import Dashboard from './components/Dashboard';
import AuthCallback from './components/AuthCallback'
import HlsPlayer from './components/HlsPlayer'

const ProtectedRoute = ({ children }) => {
  const isAuthed = !!localStorage.getItem('idToken');
  return isAuthed ? children : <Navigate to="/" replace />;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
         <Route path="/auth" element={<AuthCallback />} />
         <Route path="/player" element={<HlsPlayer />} />
        {/* 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}