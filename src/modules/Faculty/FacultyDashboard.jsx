import { useState, useEffect } from "react";
import { db } from "../../services/firebase";
import { assessQuality } from "../../services/gemini"; // Import the new grader
import { collection, query, where, getDocs, doc, updateDoc } from "firebase/firestore";

const FacultyDashboard = ({ currentUser, onLogout }) => {
  const [mySubjects, setMySubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  
  // --- UPLOAD POPUP STATE ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentTopic, setCurrentTopic] = useState(null); // Which topic are we uploading for?
  
  // Form Data
  const [pptLink, setPptLink] = useState("");
  const [pptSummary, setPptSummary] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // 1. Fetch Subjects
  useEffect(() => {
    const fetchMyWork = async () => {
      const q = query(collection(db, "subjects"), where("assignedFacultyId", "==", currentUser.id));
      const snap = await getDocs(q);
      setMySubjects(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    };
    fetchMyWork();
  }, [currentUser]);

  // 2. Open the Upload Popup
  const openUploadModal = (unitIndex, topicIndex, topicName) => {
    setCurrentTopic({ unitIndex, topicIndex, topicName });
    setPptLink("");
    setPptSummary("");
    setIsModalOpen(true);
  };

  // 3. Handle the Submission (The Magic Happens Here)
  const handleSubmitWork = async () => {
    if (!pptLink || !pptSummary) {
      alert("Please provide both a Link and a Summary.");
      return;
    }

    setIsAnalyzing(true);

    // A. CALL AI TO GRADE
    const aiResult = await assessQuality(currentTopic.topicName, pptSummary);

    // B. SAVE TO DATABASE
    const updatedPlan = { ...selectedSubject.plan };
    const topicRef = updatedPlan.units[currentTopic.unitIndex].topics[currentTopic.topicIndex];
    
    topicRef.status = "Completed";
    topicRef.pptLink = pptLink;
    topicRef.aiScore = aiResult.score;
    topicRef.aiFeedback = aiResult.feedback;
    topicRef.completedAt = new Date().toISOString();

    const subjectRef = doc(db, "subjects", selectedSubject.id);
    await updateDoc(subjectRef, { plan: updatedPlan });

    // C. UPDATE UI
    setSelectedSubject({ ...selectedSubject, plan: updatedPlan });
    setIsAnalyzing(false);
    setIsModalOpen(false);
    alert(`Upload Complete! AI Score: ${aiResult.score}/100\nFeedback: ${aiResult.feedback}`);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto bg-gray-50 min-h-screen relative">
      
      {/* HEADER */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Welcome, {currentUser.name}</h1>
          <p className="text-gray-500">Faculty Dashboard</p>
        </div>
        <button onClick={onLogout} className="text-red-600 font-bold hover:underline">Logout</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* LEFT SIDEBAR */}
        <div className="bg-white p-6 rounded-lg shadow h-fit col-span-1">
          <h2 className="font-bold text-xl mb-4">My Subjects</h2>
          {mySubjects.map(sub => (
            <div 
              key={sub.id} 
              onClick={() => setSelectedSubject(sub)}
              className={`p-3 rounded cursor-pointer border mb-2 hover:bg-blue-50 
                ${selectedSubject?.id === sub.id ? 'bg-blue-100 border-blue-500' : 'bg-white'}`}
            >
              <div className="font-bold">{sub.name}</div>
              <div className="text-xs text-gray-500">{sub.status}</div>
            </div>
          ))}
        </div>

        {/* MAIN WORKSPACE */}
        <div className="col-span-3">
          {selectedSubject ? (
            <div className="bg-white p-8 rounded-lg shadow">
              <h2 className="text-2xl font-bold mb-6 border-b pb-2">{selectedSubject.name}</h2>
              <div className="space-y-6">
                {selectedSubject.plan.units.map((unit, uIndex) => (
                  <div key={uIndex} className="bg-gray-50 p-4 rounded border">
                    <h3 className="font-bold text-lg text-blue-800 mb-3">Unit {unit.unitNumber}: {unit.unitTitle}</h3>
                    <div className="space-y-3">
                      {unit.topics.map((topic, tIndex) => (
                        <div key={tIndex} className="flex justify-between items-center bg-white p-4 rounded shadow-sm">
                          <div>
                            <p className="font-medium">{topic.topicName}</p>
                            
                            {/* SHOW SCORE IF DONE */}
                            {topic.status === "Completed" && (
                              <div className="mt-2 text-xs">
                                <span className={`px-2 py-1 rounded text-white font-bold mr-2 
                                  ${topic.aiScore >= 80 ? 'bg-green-500' : topic.aiScore >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}>
                                  Score: {topic.aiScore}/100
                                </span>
                                <span className="text-gray-500 italic">"{topic.aiFeedback}"</span>
                              </div>
                            )}
                          </div>
                          
                          {/* BUTTONS */}
                          {topic.status === "Completed" ? (
                            <button className="text-green-600 font-bold text-sm border border-green-600 px-3 py-1 rounded">
                              ✓ View
                            </button>
                          ) : (
                            <button 
                              onClick={() => openUploadModal(uIndex, tIndex, topic.topicName)}
                              className="bg-blue-600 text-white text-sm px-4 py-2 rounded hover:bg-blue-700 shadow"
                            >
                              Upload PPT
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
             <div className="text-center p-10 text-gray-400">Select a subject to begin.</div>
          )}
        </div>
      </div>

      {/* --- UPLOAD POPUP MODAL --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-xl shadow-2xl w-[500px]">
            <h2 className="text-xl font-bold mb-4">Upload Content</h2>
            <p className="text-sm text-gray-500 mb-4">Topic: <span className="font-bold text-blue-600">{currentTopic?.topicName}</span></p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold mb-1">OneDrive / Drive Link</label>
                <input 
                  type="text" 
                  className="w-full p-2 border rounded"
                  placeholder="https://onedrive..."
                  value={pptLink}
                  onChange={(e) => setPptLink(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-bold mb-1">Content Summary (For AI Grading)</label>
                <textarea 
                  className="w-full p-2 border rounded h-32"
                  placeholder="Paste the key points, slide headers, or summary of your PPT here..."
                  value={pptSummary}
                  onChange={(e) => setPptSummary(e.target.value)}
                ></textarea>
                <p className="text-xs text-gray-400 mt-1">The AI will grade your PPT based on this summary.</p>
              </div>

              <div className="flex gap-3 justify-end mt-4">
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSubmitWork}
                  disabled={isAnalyzing}
                  className="px-6 py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-700 disabled:bg-gray-400"
                >
                  {isAnalyzing ? "Analyzing Quality..." : "Submit for AI Review"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default FacultyDashboard;