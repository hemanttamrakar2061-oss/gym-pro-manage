import { Routes, Route, Navigate } from 'react-router-dom'
import PublicLayout from './layouts/PublicLayout'
import DashboardLayout from './layouts/DashboardLayout'
import ProtectedRoute from './components/shared/ProtectedRoute'

import Home from './pages/public/Home'
import About from './pages/public/About'
import Trainers from './pages/public/Trainers'
import Pricing from './pages/public/Pricing'
import Contact from './pages/public/Contact'
import Login from './pages/public/Login'
import Register from './pages/public/Register'

import MemberDashboard from './pages/member/Dashboard'
import MemberProfile from './pages/member/Profile'
import MemberChat from './pages/member/Chat'
import AICoach from './pages/member/AICoach'
import Diet from './pages/member/Diet'
import Workouts from './pages/member/Workouts'
import Membership from './pages/member/Membership'
import Payments from './pages/member/Payments'
import Progress from './pages/member/Progress'
import MemberSettings from './pages/member/Settings'

import TrainerDashboard from './pages/trainer/Dashboard'
import TrainerMembers from './pages/trainer/Members'
import MemberDetail from './pages/trainer/MemberDetail'
import TrainerChat from './pages/trainer/Chat'
import WorkoutPlans from './pages/trainer/WorkoutPlans'
import TrainerSchedule from './pages/trainer/Schedule'
import TrainerReports from './pages/trainer/Reports'

import AdminDashboard from './pages/admin/Dashboard'
import AdminMembers from './pages/admin/Members'
import AdminTrainers from './pages/admin/Trainers'
import AdminMemberships from './pages/admin/Memberships'
import AdminPayments from './pages/admin/Payments'
import AdminReports from './pages/admin/Reports'
import AdminSettings from './pages/admin/Settings'

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/trainers" element={<Trainers />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route element={<ProtectedRoute roles={['member']}><DashboardLayout /></ProtectedRoute>}>
        <Route path="/member/dashboard" element={<MemberDashboard />} />
        <Route path="/member/profile" element={<MemberProfile />} />
        <Route path="/member/chat" element={<MemberChat />} />
        <Route path="/member/ai-coach" element={<AICoach />} />
        <Route path="/member/diet" element={<Diet />} />
        <Route path="/member/workouts" element={<Workouts />} />
        <Route path="/member/membership" element={<Membership />} />
        <Route path="/member/payments" element={<Payments />} />
        <Route path="/member/progress" element={<Progress />} />
        <Route path="/member/settings" element={<MemberSettings />} />
      </Route>

      <Route element={<ProtectedRoute roles={['trainer']}><DashboardLayout /></ProtectedRoute>}>
        <Route path="/trainer/dashboard" element={<TrainerDashboard />} />
        <Route path="/trainer/members" element={<TrainerMembers />} />
        <Route path="/trainer/members/:id" element={<MemberDetail />} />
        <Route path="/trainer/chat" element={<TrainerChat />} />
        <Route path="/trainer/workout-plans" element={<WorkoutPlans />} />
        <Route path="/trainer/schedule" element={<TrainerSchedule />} />
        <Route path="/trainer/reports" element={<TrainerReports />} />
      </Route>

      <Route element={<ProtectedRoute roles={['admin']}><DashboardLayout /></ProtectedRoute>}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/members" element={<AdminMembers />} />
        <Route path="/admin/trainers" element={<AdminTrainers />} />
        <Route path="/admin/memberships" element={<AdminMemberships />} />
        <Route path="/admin/payments" element={<AdminPayments />} />
        <Route path="/admin/reports" element={<AdminReports />} />
        <Route path="/admin/settings" element={<AdminSettings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
