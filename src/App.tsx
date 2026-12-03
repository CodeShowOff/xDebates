import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router";
import { Toaster } from "@/components/ui/sonner";

const Layout = lazy(() => import("@/components/Layout"));
const Home = lazy(() => import("@/pages/Home"));
const Debates = lazy(() => import("@/pages/Debates"));
const CreateDebate = lazy(() => import("@/pages/CreateDebate"));
const DebateDetail = lazy(() => import("@/pages/DebateDetail"));
const MyDebates = lazy(() => import("@/pages/MyDebates"));
const Profile = lazy(() => import("@/pages/Profile"));
const Login = lazy(() => import("@/pages/Login"));
const SignUp = lazy(() => import("@/pages/SignUp"));
const NotFound = lazy(() => import("@/pages/NotFound"));

export default function App() {
  return (
    <>
      <Suspense fallback={<div className="min-h-screen bg-background" aria-busy="true" />}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/debates" element={<Debates />} />
            <Route path="/create-debate" element={<CreateDebate />} />
            <Route path="/debate/:debateKey" element={<DebateDetail />} />
            <Route path="/my-debates" element={<MyDebates />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/profile/:username" element={<Profile />} />
          </Route>
          <Route path="/login/*" element={<Login />} />
          <Route path="/signup/*" element={<SignUp />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <Toaster />
    </>
  );
}
