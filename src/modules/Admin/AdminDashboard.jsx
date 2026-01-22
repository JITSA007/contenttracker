import { useState, useEffect } from "react";
import { generateLecturePlan } from "../../services/gemini";
import { db } from "../../services/firebase";
import { collection, addDoc, getDocs, doc, updateDoc } from "firebase/firestore";

const AdminDashboard = () => {
  // --- STATE ---
  const [subjectName, setSubjectName] = useState("");
  const [loading, setLoading] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState(null);
  
  const [facultyName, setFacultyName] = useState("");
  const [facultyEmail, setFacultyEmail] = useState("");
  const [facultyList, setFacultyList] = useState([]);
  const [subjectsList, setSubjectsList] = useState([]); // New: List of saved subjects

  // --- LOAD DATA ---
  useEffect(() => {
    fetchFaculty();
    fetchSubjects();
  }, []);

  const fetchFaculty = async () => {
    const snap = await getDocs(collection(db, "faculty"));
    setFacultyList(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  };

  const fetchSubjects = async () => {
    const snap = await getDocs(collection(db, "subjects"));
    setSubjectsList(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  };

  // --- ACTIONS ---
  const handleGenerate = async () => {
    if (!subjectName) return;
    setLoading(true);
    const plan = await generateLecturePlan(subjectName);
    setGeneratedPlan(plan);
    setLoading(false);
  };

  const handleSaveSubject = async () => {
    try {
      setLoading(true);
      await addDoc(collection(db, "subjects"), {
        name: subjectName,
        plan: generatedPlan,
        createdAt: new Date(),
        assignedFacultyId: "", // Empty initially
        status: "Pending Assignment"
      });
      alert("Subject Saved!");
      setSubjectName("");
      setGeneratedPlan(null);
      fetchSubjects(); // Refresh the list immediately
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddFaculty = async () => {
    if (!facultyName) return;
    await addDoc(collection(db, "faculty"), { name: facultyName, email: facultyEmail });
    setFacultyName("");
    setFacultyEmail("");
    fetchFaculty();
  };

  // NEW: ASSIGN FACULTY TO SUBJECT
  const handleAssign = async (subjectId, facultyId) => {
    const subjectRef = doc(db, "subjects", subjectId);
    await updateDoc(subjectRef, {
      assignedFacultyId: facultyId,
      status: "Assigned"
    });
    alert("Faculty Assigned Successfully!");
    fetchSubjects(); // Refresh to show the change
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-12">
      
      {/* SECTION 1: TOP ROW (CREATION) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Generator */}
        <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-500">
          <h2 className="text-xl font-bold mb-4 text-blue-800">1. Generate Curriculum</h2>
          <div className="flex gap-2 mb-4">
            <input 
              value={subjectName}
              onChange={(e) => setSubjectName(e.target.value)}
              placeholder="Enter Subject Name"
              className="flex-1 p-2 border rounded"
            />
            <button 
              onClick={handleGenerate} 
              disabled={loading}
              className="bg-blue-600 text-white px-4 rounded hover:bg-blue-700"
            >
              {loading ? "..." : "Generate"}
            </button>
          </div>
          {generatedPlan && (
            <div className="mt-4">
              <div className="h-32 overflow-y-auto bg-gray-50 text-xs p-2 border mb-2">
                {generatedPlan.units.map(u => <div key={u.unitNumber}>Unit {u.unitNumber}: {u.unitTitle}</div>)}
              </div>
              <button onClick={handleSaveSubject} className="w-full bg-green-600 text-white py-2 rounded">
                Save Subject
              </button>
            </div>
          )}
        </div>

        {/* Faculty Adder */}
        <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-purple-500">
          <h2 className="text-xl font-bold mb-4 text-purple-800">2. Add Faculty</h2>
          <div className="flex gap-2 mb-2">
            <input 
              value={facultyName} onChange={(e) => setFacultyName(e.target.value)}
              placeholder="Name" className="flex-1 p-2 border rounded"
            />
            <input 
              value={facultyEmail} onChange={(e) => setFacultyEmail(e.target.value)}
              placeholder="Email" className="flex-1 p-2 border rounded"
            />
          </div>
          <button onClick={handleAddFaculty} className="w-full bg-purple-600 text-white py-2 rounded">
            Add to Roster
          </button>
        </div>
      </div>

      {/* SECTION 2: BOTTOM ROW (ASSIGNMENT) */}
      <div className="bg-white p-8 rounded-xl shadow-lg border-t-4 border-gray-800">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">3. Assignment Control Panel</h2>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-100 text-gray-600 uppercase text-sm">
                <th className="p-4">Subject Name</th>
                <th className="p-4">Total Units</th>
                <th className="p-4">Status</th>
                <th className="p-4">Assigned Faculty</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {subjectsList.map((subject) => (
                <tr key={subject.id} className="border-b hover:bg-gray-50">
                  <td className="p-4 font-medium">{subject.name}</td>
                  <td className="p-4 text-gray-500">{subject.plan?.units?.length || 0} Units</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${subject.status === 'Assigned' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {subject.status}
                    </span>
                  </td>
                  <td className="p-4">
                    {/* DROPDOWN TO SELECT FACULTY */}
                    <select 
                      className="p-2 border rounded w-full"
                      defaultValue={subject.assignedFacultyId || ""}
                      onChange={(e) => handleAssign(subject.id, e.target.value)}
                    >
                      <option value="" disabled>Select Faculty</option>
                      {facultyList.map(f => (
                        <option key={f.id} value={f.id}>{f.name}</option>
                      ))}
                    </select>
                  </td>
                  <td className="p-4 text-gray-400 text-sm">
                    {subject.assignedFacultyId ? "✅ Linked" : "Waiting"}
                  </td>
                </tr>
              ))}
              {subjectsList.length === 0 && (
                <tr><td colSpan="5" className="p-4 text-center text-gray-400">No subjects found. Create one above!</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default AdminDashboard;