
import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";
import DemoNotice from "./components/DemoNotice";
import History from "./pages/History";
import MainLayout from "./layouts/MainLayout";
import GmailIntegration from "./pages/GmailIntegration";
import Dashboard from "./pages/Dashboard";
import EmailScanner from "./pages/EmailScanner";
import BulkScanner from "./pages/BulkScanner";
import ModelPerformance from "./pages/ModelPerformance";

function ComingSoon({ title, description }) {
  return (
    <div className="p-6">

      <h1 className="text-3xl font-bold">
        {title}
      </h1>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 mt-6 text-center">

        <h2 className="text-xl font-semibold">
          Coming Soon
        </h2>

        <p className="text-slate-400 mt-3">
          {description}
        </p>

      </div>

    </div>
  );
}

const isDemoMode = import.meta.env.VITE_DEMO_MODE === "true";

export default function App() {
  return (
    <BrowserRouter>

      <Routes>

        <Route element={<MainLayout />}>

          <Route index element={<Dashboard />} />

          <Route
            path="scanner"
            element={<EmailScanner />}
          />


          <Route
            path="bulk"
            element={<BulkScanner />}
          />

          <Route
            path="performance"
            element={<ModelPerformance />}
          />

          <Route
            path="history"
            element={
              isDemoMode
                ? <DemoNotice />
                : <History />
            }
          />

          <Route
            path="gmail"
            element={
              isDemoMode
                ? <DemoNotice />
                : <GmailIntegration />
            }
          />

          <Route
            path="settings"
            element={
              <ComingSoon
                title="Settings"
                description="InboxAegis application preferences and security settings will be added later."
              />
            }
          />

        </Route>

      </Routes>

    </BrowserRouter>
  );
}
