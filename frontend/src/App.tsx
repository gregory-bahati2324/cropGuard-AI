import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LanguageProvider } from "./hooks/useLanguage";
import { ToastProvider } from "./hooks/useToast";
import LandingPage from "./pages/LandingPage";
import HomePage from "./pages/HomePage";
import ResultPage from "./pages/ResultPage";
import ChatPage from "./pages/ChatPage";
import ChatHistoryPage from "./pages/ChatHistoryPage";

export default function App() {
  return (
    <LanguageProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/app" element={<HomePage />} />
            <Route path="/result" element={<ResultPage />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/chat-history" element={<ChatHistoryPage />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </LanguageProvider>
  );
}
