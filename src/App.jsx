import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";

import Header from "./components/Header/Header";
import Player from "./components/Player/Player";

import Splash from "./Pages/Auth/Splash";
import Login from "./Pages/Auth/Login";
import Register from "./Pages/Auth/Register";
import ForgotPassword from "./Pages/Auth/ForgotPassword";
import ResetPassword from "./Pages/Auth/ResetPassword";

import Home from "./Pages/Home/Home";
import Live from "./Pages/Live/Live";
import News from "./Pages/News/News";
import Programs from "./Pages/Programs/Programs";
import Schedule from "./Pages/Schedule/Schedule";
import Sports from "./Pages/Sports/Sports";

import { AudioProvider } from "./context/audioContext";
import { AuthProvider, useAuth } from "./context/AuthContext";

import "./App.css";

function UnAuthenticateApp() {
  return (
    <Routes>
      <Route path="/" element={<Splash />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      {/* Cualquier ruta desconocida → splash */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function AuthenticateApp() {
  return (
    <>
      <Header />
      <main className="MainContainer">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/live" element={<Live />} />
          <Route path="/news" element={<News />} />
          <Route path="/programs" element={<Programs />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/sports" element={<Sports />} />
          {/* Si el user logueado cae en /login, /register, etc → home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Player />
    </>
  );
}

function AppContent() {
  const { isAuthenticated } = useAuth();
  return (
    <div className="appContainer">
      <Router>
        {isAuthenticated ? <AuthenticateApp /> : <UnAuthenticateApp />}
      </Router>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Toaster position="top-right" richColors closeButton duration={3000} />
      <AudioProvider>
        <AppContent />
      </AudioProvider>
    </AuthProvider>
  );
}
