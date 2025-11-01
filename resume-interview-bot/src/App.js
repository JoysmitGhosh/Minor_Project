import logo from './logo.svg';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import DropdownSender from './Components/Job_role';
import HomePage from './Components/Home';
import ModePage from './Components/Mode';
import QuestionForm from './Components/QNA';
import LogIn from './Components/Login';
import Signup from './Components/Signup';
import Teacher from './Components/Teacher';
import Monitor_Cam from './Components/Monitor_Cam';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import AuthRoute from './utils/AuthRoute'; // ✅ Import

function App() {
  const name = sessionStorage.getItem("name"); 

  return (
    <Router>
      <div>
        <header className='header'>
          <h1 style={{ fontSize: "1.5rem", fontWeight: "bold" }}>Online Interviewer</h1>
          <nav>
            <ul className='navList'>
              <li><Link to="/login" className='navItem'><strong>{name}</strong></Link></li>
              <li><Link to="/" className='navItem'>Home</Link></li>
              <li><Link to="/mode" className='navItem'>Jobs</Link></li>
              <li><Link to="/about" className='navItem'>About</Link></li>
              <li><Link to="/contact" className='navItem'>Contact</Link></li>
            </ul>
          </nav>
        </header>

        <Routes>
          <Route
            path="/mode"
            element={
              <AuthRoute allowedRoles={["student"]}>
                <ModePage />
              </AuthRoute>
            }
          />
          <Route
            path="/qna"
            element={
              <AuthRoute allowedRoles={["student"]}>
                <QuestionForm />
              </AuthRoute>
            }
          />

          <Route
            path="/teacher"
            element={
              <AuthRoute allowedRoles={["teacher"]}>
                <Teacher />
              </AuthRoute>
            }
          />

          <Route path="/" element={<HomePage />} />
          <Route path="/dropdown" element={<DropdownSender />} />
          <Route path="/login" element={<LogIn />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/monitor_cam" element={<Monitor_Cam />} />

          {/* Placeholder routes */}
          <Route path="/about" element={<div className="container"><h2>About Page</h2></div>} />
          <Route path="/contact" element={<div className="container"><h2>Contact Page</h2></div>} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;

