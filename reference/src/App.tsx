import { useLayoutEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import SiteFooter from "./components/SiteFooter";
import SiteHeader from "./components/SiteHeader";
import EnterprisePage from "./routes/EnterprisePage";
import OutlinePage from "./routes/OutlinePage";
import OverviewPage from "./routes/OverviewPage";
import ReviewsPage from "./routes/ReviewsPage";
import { applyThemeToRoot, themeVars } from "./theme";

export const ROUTES = [
  { path: "/", label: "课程概览" },
  { path: "/outline", label: "课程大纲" },
  { path: "/reviews", label: "学员评价" },
  { path: "/enterprise", label: "企业团购" },
];

export default function App() {
  useLayoutEffect(() => {
    applyThemeToRoot();
  }, []);

  return (
    <div className="app" style={themeVars()} data-testid="app">
      <a className="skip-link" href="#main">跳到主要内容</a>
      <SiteHeader />
      <main id="main" className="site-main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<OverviewPage />} />
          <Route path="/outline" element={<OutlinePage />} />
          <Route path="/reviews" element={<ReviewsPage />} />
          <Route path="/enterprise" element={<EnterprisePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <SiteFooter />
    </div>
  );
}
