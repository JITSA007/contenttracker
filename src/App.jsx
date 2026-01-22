import { useState } from "react";
import AdminDashboard from "./modules/Admin/AdminDashboard";
import FacultyDashboard from "./modules/Faculty/FacultyDashboard";
import AuthScreen from "./modules/Auth/AuthScreen";

function App() {
  const [currentUser, setCurrentUser] = useState(null);

  // If NOT logged in, show the Login/Signup Screen
  if (!currentUser) {
    return <AuthScreen onLogin={(user) => setCurrentUser(user)} />;
  }

  // If Logged in as ADMIN
  if (currentUser.role === 'admin') {
    return (
      <div className="relative">
        {/* Logout Button */}
        <div className="bg-white shadow p-4 flex justify-between items-center">
          <span className="font-bold text-blue-900">Admin Console</span>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">Logged in as {currentUser.name || 'Admin'}</span>
            <button 
              onClick={() => setCurrentUser(null)} 
              className="bg-red-100 text-red-600 px-4 py-1 rounded hover:bg-red-200"
            >
              Logout
            </button>
          </div>
        </div>
        <AdminDashboard />
      </div>
    );
  }

  // If Logged in as FACULTY
  return (
    <FacultyDashboard 
      currentUser={currentUser} 
      onLogout={() => setCurrentUser(null)} 
    />
  );
}

export default App;