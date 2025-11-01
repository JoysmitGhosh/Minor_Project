import { useEffect, useState } from "react";
import { apiRequest } from "../utils/api"; // adjust the path

const Teacher = () => {
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMarks = async () => {
      try {
        const response = await apiRequest("http://127.0.0.1:8000/student-marks/");
        const data = await response.json();
        setMarks(data);
      } catch (err) {
        console.error("Error fetching marks:", err);
        setError("Failed to load student marks.");
      } finally {
        setLoading(false);
      }
    };

    fetchMarks();
  }, []);

  if (loading) return <p className="text-center text-lg">Loading...</p>;
  if (error) return <p className="text-red-500 text-center">{error}</p>;

  return (
    <div className="max-w-5xl mx-auto p-6 bg-gray-100 rounded-xl shadow-md">
      <h2 className="text-2xl font-bold text-center mb-6">📊 Teacher Dashboard</h2>
      <table className="w-full border-collapse border border-gray-300">
        <thead className="bg-gray-200">
          <tr>
            <th className="border border-gray-300 px-4 py-2">ID</th>
            <th className="border border-gray-300 px-4 py-2">Student Name</th>
            <th className="border border-gray-300 px-4 py-2">Email</th>
            <th className="border border-gray-300 px-4 py-2">Role</th>
            <th className="border border-gray-300 px-4 py-2">Score</th>
            <th className="border border-gray-300 px-4 py-2">Violations</th>
            <th className="border border-gray-300 px-4 py-2">Date</th>
          </tr>
        </thead>
        <tbody>
          {marks.length > 0 ? (
            marks.map((mark) => (
              <tr key={mark.id} className="text-center">
                <td className="border border-gray-300 px-4 py-2">{mark.id}</td>
                <td className="border border-gray-300 px-4 py-2">{mark.student_name}</td>
                <td className="border border-gray-300 px-4 py-2">{mark.student_email}</td>
                <td className="border border-gray-300 px-4 py-2">{mark.role}</td>
                <td className="border border-gray-300 px-4 py-2">{mark.score}/10</td>
                <td className="border border-gray-300 px-4 py-2">{mark.violations_count}</td>
                <td className="border border-gray-300 px-4 py-2">
                  {new Date(mark.created_at).toLocaleString()}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" className="text-center py-4 text-gray-500">
                No marks available
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Teacher;
