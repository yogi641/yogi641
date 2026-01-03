import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import { LandingPage } from "./components/LandingPage";
import { QuestionFlow } from "./components/QuestionFlow";
import { RecommendedPaths } from "./components/RecommendedPaths";
import { PathDetails } from "./components/PathDetails";
import { FinalJourney } from "./components/FinalJourney";

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/land" replace />} />
          <Route path="/land" element={<LandingPage />} />
          <Route path="/questions" element={<QuestionFlow />} />
          <Route path="/recommend" element={<RecommendedPaths />} />
          <Route path="/path" element={<PathDetails />} />
          <Route path="/final/:pathId?" element={<FinalJourney />} />
        </Routes>
      </AppProvider>
    </BrowserRouter>
  );
}
