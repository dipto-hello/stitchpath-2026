import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { AppStateProvider } from './state/AppStateContext';
import { LandingPage } from './pages/LandingPage';
import { WorkbenchPage } from './pages/WorkbenchPage';
import { FeaturesPage } from './pages/FeaturesPage';
import { DemoUserPage } from './pages/DemoUserPage';
import { DemoAdminPage } from './pages/DemoAdminPage';
import { AdminPage } from './pages/AdminPage';
import { DataPage } from './pages/DataPage';
import { SecurityPage } from './pages/SecurityPage';
import { ArchitecturePage } from './pages/ArchitecturePage';
import { PresentationPage } from './pages/PresentationPage';
import { PitchDeckPage } from './pages/PitchDeckPage';
import { AuditPage } from './pages/AuditPage';
import { DocumentationPage } from './pages/DocumentationPage';
import { PromptPage } from './pages/PromptPage';
import { NotFoundPage } from './pages/NotFoundPage';

export function App() {
  return (
    <ErrorBoundary>
      <AppStateProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/app" element={<WorkbenchPage />} />
              <Route path="/features" element={<FeaturesPage />} />
              <Route path="/demo-user" element={<DemoUserPage />} />
              <Route path="/demo-admin" element={<DemoAdminPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/data" element={<DataPage />} />
              <Route path="/security" element={<SecurityPage />} />
              <Route path="/architecture" element={<ArchitecturePage />} />
              <Route path="/presentation" element={<PresentationPage />} />
              <Route path="/pitchdeck" element={<PitchDeckPage />} />
              <Route path="/audit" element={<AuditPage />} />
              <Route path="/documentation" element={<DocumentationPage />} />
              <Route path="/prompt" element={<PromptPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </AppStateProvider>
    </ErrorBoundary>
  );
}

export default App;
