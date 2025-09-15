import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import Recorder from './Recorder';

/* =====================================================================
   StreamCraft Dashboard — Redesigned by Gemini
   - A fresh, modern, and functional dashboard UI.
   - Displays a grid of video recordings with previews.
   - Prominent "Start Recording" button in the header.
   - A clean, organized layout for managing videos.
   - Integrates the user's original logic for authentication and the recorder modal.
   - Fully responsive and built with Tailwind CSS in a single file.
   ===================================================================== */


/* ----------------------- Icon Components ------------------------- */
const VideoIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 8-6 4 6 4V8Z"/><rect width="14" height="12" x="2" y="6" rx="2" ry="2"/></svg>
);
const UserIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
);
const PlayIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
);
const LinkIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.72"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.72-1.72"/></svg>
);
const TrashIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
);
const MoreHorizontalIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
);




/* ----------------------- Main Dashboard Component ------------------------- */
const Dashboard = () => {
  const [userEmail, setUserEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [showRecorder, setShowRecorder] = useState(false);

  // Mock data for video listings
  const [videos, setVideos] = useState([
    { id: 1, title: "Weekly Team Sync", duration: "45:12", date: "2024-09-10", thumbnail: "https://placehold.co/600x400/8B5CF6/FFFFFF?text=Team+Sync" },
    { id: 2, title: "Q3 Project Kickoff", duration: "1:12:30", date: "2024-09-08", thumbnail: "https://placehold.co/600x400/3B82F6/FFFFFF?text=Q3+Kickoff" },
    { id: 3, title: "New Feature Demo", duration: "08:45", date: "2024-09-07", thumbnail: "https://placehold.co/600x400/10B981/FFFFFF?text=Feature+Demo" },
    { id: 4, title: "Onboarding Walkthrough", duration: "22:05", date: "2024-09-05", thumbnail: "https://placehold.co/600x400/F59E0B/FFFFFF?text=Onboarding" },
    { id: 5, title: "Bug Report - Login Flow", duration: "02:18", date: "2024-09-04", thumbnail: "https://placehold.co/600x400/EF4444/FFFFFF?text=Bug+Report" },
    { id: 6, title: "Design Review Session", duration: "58:20", date: "2024-09-02", thumbnail: "https://placehold.co/600x400/6366F1/FFFFFF?text=Design+Review" },
  ]);

  // Using the user's original authentication logic
  useEffect(() => {
    try {
      const idToken = localStorage.getItem('idToken');
      if (idToken && idToken.split('.').length === 3) {
        const payload = JSON.parse(atob(idToken.split('.')[1]));
        setUserEmail(payload?.email || 'Authenticated User');
      } else {
        setUserEmail('Authenticated User');
      }
    } catch {
      setUserEmail('Authenticated User');
    } finally {
      setLoading(false);
    }
  }, []);


  const VideoCard = ({ video }) => (
    <div className="group">
        <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-slate-800 border border-slate-700/80 group-hover:border-purple-500/60 transition-all">
            <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover"/>
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
            <div className="absolute bottom-3 right-3 text-xs bg-black/50 text-white px-2 py-1 rounded-md">{video.duration}</div>
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/50">
                <button className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/30">
                    <PlayIcon className="w-8 h-8"/>
                </button>
            </div>
        </div>
        <div className="mt-3 flex justify-between items-start">
            <div>
                <h3 className="font-semibold text-white leading-tight">{video.title}</h3>
                <p className="text-sm text-slate-400 mt-1">Recorded on {video.date}</p>
            </div>
            <div className="relative">
                <button className="p-2 text-slate-400 hover:text-white">
                    <MoreHorizontalIcon className="w-5 h-5"/>
                </button>
                {/* Dropdown can be implemented here */}
            </div>
        </div>
    </div>
  );

  return (
    <>
    {/* Add Google Font stylesheet link using a standard style tag */}
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
      body { font-family: 'Inter', sans-serif; }
    `}</style>

    <div className="min-h-screen bg-[#0B0F19] text-slate-200 antialiased">
      {/* --- Header --- */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-slate-900/50 border-b border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-lg bg-purple-500/20 flex items-center justify-center border-2 border-transparent group-hover:border-purple-500 transition-colors">
               <VideoIcon className="w-5 h-5 text-purple-400" />
            </div>
            <span className="text-lg font-bold tracking-wide text-white">StreamCraft</span>
          </Link>
          
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowRecorder(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold bg-purple-600 text-white rounded-lg shadow-lg shadow-purple-500/20 hover:bg-purple-700 transition-colors"
            >
              <VideoIcon className="w-5 h-5"/>
              <span>Start Recording</span>
            </button>
             <div className="w-px h-6 bg-slate-700"></div>
            <div className="flex items-center gap-3">
                 <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center">
                    <UserIcon className="w-5 h-5 text-slate-400"/>
                 </div>
                 {loading ? (
                    <div className="animate-pulse h-4 w-24 bg-slate-700 rounded-md"></div>
                 ) : (
                    <div className="text-sm text-slate-300 hidden sm:block">{userEmail}</div>
                 )}
            </div>
          </div>
        </div>
      </header>

      {/* --- Main Content --- */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex justify-between items-center mb-8">
            <h1 className="text-2xl font-bold text-white">Your Recordings</h1>
            {/* Add filter/sort options here if needed */}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
            {videos.map(video => (
                <VideoCard key={video.id} video={video}/>
            ))}
        </div>
      </main>

      {/* --- Recorder Modal --- */}
      {showRecorder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowRecorder(false)}
          />
          <div className="relative w-full max-w-4xl rounded-2xl bg-slate-900 border border-slate-700/80 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-red-500 animate-pulse"></div>
                <h2 className="text-sm font-semibold text-white">Screen & Audio Recorder</h2>
              </div>
              <button
                onClick={() => setShowRecorder(false)}
                className="px-3 py-1 text-sm text-slate-300 hover:bg-slate-800 rounded-md"
              >
                Close
              </button>
            </div>
            <div className="p-6">
              <Recorder />
            </div>
          </div>
        </div>
      )}
    </div>
    </>
  );
};

export default Dashboard;


// import React, { useEffect, useState } from 'react';
// import Recorder from './Recorder'; // <-- adjust path if needed

// const Dashboard = () => {
//   const [userEmail, setUserEmail] = useState('');
//   const [loading, setLoading] = useState(true);

//   // UI state for the Recorder modal
//   const [showRecorder, setShowRecorder] = useState(false);

//   useEffect(() => {
//     try {
//       const idToken = localStorage.getItem('idToken');
//       if (idToken && idToken.split('.').length === 3) {
//         const payload = JSON.parse(atob(idToken.split('.')[1]));
//         setUserEmail(payload?.email || 'Authenticated User');
//       } else {
//         setUserEmail('Authenticated User');
//       }
//     } catch {
//       setUserEmail('Authenticated User');
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   return (
//     <div className="min-h-screen bg-slate-950 text-white">
//       {/* Top bar */}
//       <header className="sticky top-0 z-20 backdrop-blur bg-slate-900/60 border-b border-white/10">
//         <div className="mx-auto max-w-7xl px-4 h-16 flex items-center justify-between">
//           <div className="flex items-center gap-3">
//             <div className="h-9 w-9 rounded-2xl bg-blue-500/20 grid place-items-center">
//               <span className="text-blue-400 font-black">SC</span>
//             </div>
//             <span className="text-xl font-semibold">StreamCraft Dashboard</span>
//           </div>
//           <a
//             href="/"
//             className="rounded-xl border border-white/15 px-4 py-2 text-sm hover:bg-white/5 transition"
//           >
//             Home
//           </a>
//         </div>
//       </header>

//       <main className="mx-auto max-w-7xl px-4 py-10">
//         <div className="grid lg:grid-cols-3 gap-6">
//           {/* Welcome Card */}
//           <div className="lg:col-span-2 rounded-2xl bg-white/5 border border-white/10 p-6">
//             {loading ? (
//               <div className="animate-pulse h-6 w-48 bg-white/10 rounded"></div>
//             ) : (
//               <>
//                 <h1 className="text-2xl font-bold">Welcome, {userEmail}</h1>
//                 <p className="mt-2 text-slate-300 text-sm">
//                   Track your recordings, check live status, and manage playback links.
//                 </p>
//               </>
//             )}

//             {/* Stats */}
//             <div className="mt-6 grid sm:grid-cols-3 gap-4">
//               <div className="rounded-xl bg-white/5 border border-white/10 p-4">
//                 <div className="text-xs text-slate-400">Recordings</div>
//                 <div className="text-2xl font-bold">—</div>
//               </div>
//               <div className="rounded-xl bg-white/5 border border-white/10 p-4">
//                 <div className="text-xs text-slate-400">Live</div>
//                 <div className="text-2xl font-bold">—</div>
//               </div>
//               <div className="rounded-xl bg-white/5 border border-white/10 p-4">
//                 <div className="text-xs text-slate-400">Storage</div>
//                 <div className="text-2xl font-bold">—</div>
//               </div>
//             </div>

//             {/* Actions */}
//             <div className="mt-6 flex flex-wrap gap-3 items-center">
//   {/* primary CTA */}
//   <button
//     onClick={() => setShowRecorder(true)}
//     className="rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 px-5 py-2.5 text-sm font-semibold shadow hover:opacity-95 transition"
//   >
//     🎥 Start Recording
//   </button>

//   {/* secondary icon-style actions */}
//   <button className="inline-flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/10 transition">
//     ⬆️ Upload Test
//   </button>

//   <button className="inline-flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/10 transition">
//     ⚙️ Generate HLS
//   </button>
// </div>
//           </div>

//           {/* Recent Activity */}
//           <aside className="rounded-2xl bg-white/5 border border-white/10 p-6">
//             <h2 className="text-lg font-semibold">Recent activity</h2>
//             <ul className="mt-4 space-y-3 text-sm text-slate-300">
//               <li className="flex items-center gap-3">
//                 <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
//                 Lambda packaged segment_0004.ts
//               </li>
//               <li className="flex items-center gap-3">
//                 <span className="h-2 w-2 rounded-full bg-blue-400"></span>
//                 Playlist hls/index.m3u8 updated
//               </li>
//               <li className="flex items-center gap-3">
//                 <span className="h-2 w-2 rounded-full bg-amber-400"></span>
//                 New session created
//               </li>
//             </ul>
//           </aside>
//         </div>

//         {/* Recordings table placeholder */}
//         <section className="mt-8 rounded-2xl bg-white/5 border border-white/10">
//           <div className="p-6 border-b border-white/10 flex items-center justify-between">
//             <h3 className="text-lg font-semibold">Your Recordings</h3>
//             <div className="text-sm text-slate-400">Auto-refresh every 30s (UI only)</div>
//           </div>
//           <div className="p-4 overflow-x-auto">
//             <table className="min-w-full text-sm">
//               <thead className="text-left text-slate-300">
//                 <tr>
//                   <th className="py-3 px-2">Name</th>
//                   <th className="py-3 px-2">Status</th>
//                   <th className="py-3 px-2">Duration</th>
//                   <th className="py-3 px-2">Updated</th>
//                   <th className="py-3 px-2">Actions</th>
//                 </tr>
//               </thead>
//               <tbody className="text-slate-200">
//                 {['Session A', 'Session B', 'Session C'].map((row, idx) => (
//                   <tr key={row} className={idx % 2 ? 'bg-white/5' : ''}>
//                     <td className="py-3 px-2">{row}</td>
//                     <td className="py-3 px-2">
//                       <span className="inline-flex items-center gap-2">
//                         <span className="h-2 w-2 rounded-full bg-emerald-400"></span>Ready
//                       </span>
//                     </td>
//                     <td className="py-3 px-2">—</td>
//                     <td className="py-3 px-2">just now</td>
//                     <td className="py-3 px-2">
//                       <div className="flex gap-2">
//                         <button className="rounded-lg border border-white/15 px-3 py-1 hover:bg-white/5">View</button>
//                         <button className="rounded-lg border border-white/15 px-3 py-1 hover:bg-white/5">Copy Link</button>
//                         <button className="rounded-lg border border-white/15 px-3 py-1 hover:bg-white/5">Delete</button>
//                       </div>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         </section>
//       </main>

//       {/* ========= Recorder Modal (UI only; your Recorder logic is untouched) ========= */}
//       {showRecorder && (
//         <div className="fixed inset-0 z-50">
//           {/* backdrop */}
//           <div
//             className="absolute inset-0 bg-black/60 backdrop-blur-sm"
//             onClick={() => setShowRecorder(false)}
//           />
//           {/* modal content */}
//           <div className="absolute inset-0 flex items-center justify-center p-4">
//             <div className="w-full max-w-3xl rounded-2xl bg-slate-900 border border-white/10 shadow-2xl overflow-hidden">
//               <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
//                 <div className="text-sm font-semibold">Screen + Audio Recorder</div>
//                 <button
//                   onClick={() => setShowRecorder(false)}
//                   className="rounded-lg px-3 py-1 text-slate-200 hover:bg-white/10"
//                 >
//                   Close
//                 </button>
//               </div>

//               <div className="p-4">
//                 {/* ⬇️ Your exact Recorder component rendered here */}
//                 <Recorder />
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default Dashboard;