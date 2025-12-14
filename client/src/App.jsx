// import React from 'react';
// import { Routes, Route } from 'react-router-dom';
// import Starting from './pages/starting';
// import SignIn from './pages/signIn';
// import SignUp from './pages/signUp';
// import StaffHome from './pages/staffHome';
// import Attendance from './pages/studentAttendance';
// import AttendanceTaking from './pages/attendanceTaking';
// import StaffPlayers from './pages/staffPlayers';
// import AddPlayer from './pages/addPlayer';
// import EditPlayer from './pages/editPlayer';
// import StaffCalendar from './pages/staffCalendar';
// import StaffAttendance from './pages/staffAttendance';
// import Support from './pages/Support';
// import StudentHome from './pages/studentHome';
// import StudentAttendance from './pages/studentAttendance';
// import StudentCalendar from './pages/studentCalendar';
// import StudentProfile from './pages/studentProfile';
// import EditProfile from './pages/editProfile';
// import StudentSupport from './pages/studentSupport';

// function App() {
//   return (
//     <Routes>
//       {/* Default Route */}
//       <Route path="/" element={<Starting />} />
//       {/* Other Routes */}
//       <Route path="/signIn" element={<SignIn />} />
//       <Route path="/signUp" element={<SignUp />} />
//       <Route path="/attendance" element={<Attendance />} />
//       <Route path="/attendanceTaking" element={<AttendanceTaking />} />
//       <Route path="/staffPlayers" element={<StaffPlayers />} />
//       <Route path="/addPlayer" element={<AddPlayer />} />
//       <Route path="/editPlayer/:id" element={<EditPlayer />} />
//       <Route path="/staffCalendar" element={<StaffCalendar />} />
//       <Route path="/staffAttendance" element={<StaffAttendance />} />
//       <Route path="/support" element={<Support />} />
//       <Route path="/studentHome" element={<StudentHome />} />
//       <Route path='/staffHome' element={<StaffHome />} />
//       <Route path='/studentAttendance' element={<StudentAttendance />} />
//       <Route path='/studentCalendar' element={<StudentCalendar />} />
//       <Route path='/studentProfile' element={<StudentProfile />} />
//       <Route path='/editProfile' element={<EditProfile />} />
//       <Route path='/studentSupport' element={<StudentSupport />} />
//     </Routes>
//   );
// }

// export default App;





import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Starting from './pages/starting';
import SignIn from './pages/signIn';
import SignUp from './pages/signUp';
import StaffHome from './pages/staffHome';
import Attendance from './pages/studentAttendance';
import StaffPlayers from './pages/staffPlayers';
import AddPlayer from './pages/addPlayer';
import EditPlayer from './pages/editPlayer';
import StaffCalendar from './pages/staffCalendar';
import StaffAttendance from './pages/staffAttendance';
import Support from './pages/Support';
import StudentHome from './pages/studentHome';
import StudentAttendance from './pages/studentAttendance';
import StudentCalendar from './pages/studentCalendar';
import StudentProfile from './pages/studentProfile';
import EditProfile from './pages/editProfile';
import StudentSupport from './pages/studentSupport';
import Public from './pages/public';
import ProtectedRoute from './components/ProtectedRoute'; // Import the ProtectedRoute component

function App() {
  return (
    <Routes>
      {/* Default Route */}
      <Route path="/" element={<Starting />} />
      {/* Other Routes */}
      <Route path="/signIn" element={<SignIn />} />
      <Route path="/signUp" element={<SignUp />} />
      <Route path="/public" element={<Public />} />

      {/* Staff Routes protected with ProtectedRoute */}
      <Route path="/staffHome" element={<ProtectedRoute element={StaffHome} />} />
      <Route path="/staffPlayers" element={<ProtectedRoute element={StaffPlayers} />} />
      <Route path="/addPlayer" element={<ProtectedRoute element={AddPlayer} />} />
      <Route path="/editPlayer/:id" element={<ProtectedRoute element={EditPlayer} />} />
      <Route path="/staffCalendar" element={<ProtectedRoute element={StaffCalendar} />} />
      <Route path="/staffAttendance" element={<ProtectedRoute element={StaffAttendance} />} />
      <Route path="/support" element={<ProtectedRoute element={Support} />} />

      {/* Student Routes */}
      <Route path="/studentHome" element={<StudentHome />} />
      <Route path="/attendance" element={<Attendance />} />
      <Route path="/studentAttendance" element={<StudentAttendance />} />
      <Route path="/studentCalendar" element={<StudentCalendar />} />
      <Route path="/studentProfile" element={<StudentProfile />} />
      <Route path="/editProfile" element={<EditProfile />} />
      <Route path="/studentSupport" element={<StudentSupport />} />
    </Routes>
  );
}

export default App;

