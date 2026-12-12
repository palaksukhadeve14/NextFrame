import { Route, Routes } from "react-router-dom";
import PublicLayout from "./components/layout/PublicLayout";
import AppLayout from "./components/layout/AppLayout";
import { GuestRoute, ProtectedRoute } from "./components/layout/RouteGuards";
import Landing from "./pages/Landing";
import { Login, Register } from "./pages/Auth";
import { Profile, ProfileSetup } from "./pages/ProfilePage";
import Dashboard from "./pages/Dashboard";
import { CreateExperience, ExperienceDetails, ExperienceForm, MyExperiences } from "./pages/Experiences";
import Reflection from "./pages/Reflection";
import NextStep from "./pages/NextStep";
import { AIPlanReview, MyPlans, MyProgress, PlanDetails, PlanEditor } from "./pages/Plans";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Landing />} />
      </Route>

      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/profile-setup" element={<ProfileSetup />} />
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/experiences" element={<MyExperiences />} />
          <Route path="/experiences/new" element={<CreateExperience />} />
          <Route path="/experiences/new/:template" element={<ExperienceForm />} />
          <Route path="/experiences/:id" element={<ExperienceDetails />} />
          <Route path="/experiences/:id/edit" element={<ExperienceForm />} />
          <Route path="/experiences/:id/next" element={<NextStep />} />
          <Route path="/experiences/:id/reflect" element={<Reflection />} />
          <Route path="/experiences/:experienceId/plan/new" element={<PlanEditor />} />
          <Route path="/experiences/:experienceId/plan/review" element={<AIPlanReview />} />
          <Route path="/plans" element={<MyPlans />} />
          <Route path="/plans/:id" element={<PlanDetails />} />
          <Route path="/progress" element={<MyProgress />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
