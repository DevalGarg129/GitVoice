import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "./context/ThemeContext";
import HomePage from "./pages/HomePage";
import AnalyzePage from "./pages/AnalyzePage";
import CodeReview from "./components/codeReview";
import RepositoryReview from "./components/RepositoryReview";
import PullRequestReview from "./components/PullRequestReview";
import ReviewDashboard from "./pages/ReviewDashboard";
import ReviewDetails from "./pages/ReviewDetails";

export default function App() {
  return (
    <ThemeProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "var(--bg2)",
            color: "var(--text)",
            border: "1px solid var(--border)",
            fontFamily: "inherit",
            fontSize: "13px",
          },
          duration: 3000,
        }}
      />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/analyze" element={<AnalyzePage />} />
        <Route path="/code-review" element={<CodeReview />} />
        <Route path="/repo-review" element={<RepositoryReview />} />
        <Route path="/pull-request-review" element={<PullRequestReview />} />
        <Route path="/dashboard" element={<ReviewDashboard />} />
        <Route path="/reviews/:id" element={<ReviewDetails />} />
      </Routes>
    </ThemeProvider>
  );
}
