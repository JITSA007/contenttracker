import { useState } from "react";
import { db } from "../../services/firebase";
import { collection, addDoc, getDocs, query, where } from "firebase/firestore";

const AuthScreen = ({ onLogin }) => {
  const [isLoginMode, setIsLoginMode] = useState(true); // Toggle between Login/Signup
  const [loading, setLoading] = useState(false);
  
  // Form Data
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("faculty"); // Default role

  // --- HANDLE LOGIN ---
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (role === 'admin') {
        // Simple Admin Check (In real apps, use passwords!)
        if (email.toLowerCase() === 'admin@test.com') {
           onLogin({ name: 'Super Admin', role: 'admin' });
        } else {
           alert("Invalid Admin Email (Try: admin@test.com)");
        }
      } else {
        // Faculty Login: Search DB for this email
        const q = query(collection(db, "faculty"), where("email", "==", email));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          const userData = querySnapshot.docs[0].data();
          const userId = querySnapshot.docs[0].id;
          onLogin({ id: userId, ...userData, role: 'faculty' });
        } else {
          alert("No account found with this email. Please Sign Up.");
        }
      }
    } catch (error) {
      console.error(error);
      alert("Login Error");
    }
    setLoading(false);
  };

  // --- HANDLE SIGNUP ---
  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. Check if email already exists
      const q = query(collection(db, "faculty"), where("email", "==", email));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        alert("Account already exists! Please Login.");
        setLoading(false);
        return;
      }

      // 2. Create new user in Firestore
      const newUser = {
        name: name,
        email: email,
        role: role, // 'faculty' or 'admin'
        createdAt: new Date()
      };

      const docRef = await addDoc(collection(db, "faculty"), newUser);
      
      alert("Account Created! You are now logged in.");
      onLogin({ id: docRef.id, ...newUser });

    } catch (error) {
      console.error(error);
      alert("Signup Failed");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-96">
        
        {/* Header */}
        <h1 className="text-3xl font-bold text-center text-blue-900 mb-2">
          {isLoginMode ? "Welcome Back" : "Join the Team"}
        </h1>
        <p className="text-center text-gray-500 mb-8">
          Faculty Content Tracker
        </p>

        {/* Form */}
        <form onSubmit={isLoginMode ? handleLogin : handleSignup} className="space-y-4">
          
          {/* Name Field (Only for Signup) */}
          {!isLoginMode && (
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Full Name</label>
              <input 
                required
                type="text" 
                className="w-full p-3 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Ex. Dr. John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          {/* Email Field */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Email Address</label>
            <input 
              required
              type="email" 
              className="w-full p-3 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="Ex. professor@university.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* Role Selection */}
          {!isLoginMode && (
             <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">I am a...</label>
              <select 
                value={role} 
                onChange={(e) => setRole(e.target.value)}
                className="w-full p-3 border rounded"
              >
                <option value="faculty">Faculty Member</option>
                <option value="admin">Admin / Program Director</option>
              </select>
             </div>
          )}
          
          {/* Submit Button */}
          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-blue-800 text-white py-3 rounded font-bold hover:bg-blue-900 transition"
          >
            {loading ? "Processing..." : (isLoginMode ? "Login" : "Create Account")}
          </button>
        </form>

        {/* Toggle Mode */}
        <div className="mt-6 text-center border-t pt-4">
          <p className="text-sm text-gray-600">
            {isLoginMode ? "New here?" : "Already have an account?"}
            <button 
              onClick={() => setIsLoginMode(!isLoginMode)}
              className="ml-2 text-blue-600 font-bold hover:underline"
            >
              {isLoginMode ? "Create Account" : "Login"}
            </button>
          </p>
        </div>

        {/* Helper Note for Demo */}
        {isLoginMode && (
          <div className="mt-4 p-2 bg-yellow-50 text-xs text-yellow-800 rounded border border-yellow-200">
            <strong>Demo Tip:</strong> <br/>
            Admin Email: <code>admin@test.com</code><br/>
            Faculty: Use the email you signed up with.
          </div>
        )}

      </div>
    </div>
  );
};

export default AuthScreen;