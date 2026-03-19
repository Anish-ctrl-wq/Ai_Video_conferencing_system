import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";

import LandingPage from "./pages/LandingPage";
import HomePage from "./pages/HomePage";
import AuthenticationPage from "./pages/AuthenticationPage";
import VideoMeetPage from "./pages/VideoMeetPage";
import HistoryPage from "./pages/HistoryPage";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/auth" element={<AuthenticationPage />} />
          <Route path="/meet/:id" element={<VideoMeetPage />} />
          <Route path="/history" element={<HistoryPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;