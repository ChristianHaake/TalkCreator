import { StrictMode } from 'react';
import { LocaleProvider } from './i18n';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router';
import './index.css';
import { Layout } from './components/layout/Layout';
import { Home } from './pages/Home';
import { ContactPage } from './pages/ContactPage';
import { ContentPage } from './pages/ContentPage';
import { SupportPage } from './pages/SupportPage';
import { SessionProvider } from './shared/SessionProvider';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LocaleProvider>
      <BrowserRouter>
        <SessionProvider>
          <Layout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/plan" element={<Home />} />
              <Route path="/kontakt" element={<ContactPage />} />
              <Route path="/unterstuetzung" element={<SupportPage />} />
              <Route path="/:pageId" element={<ContentPage />} />
            </Routes>
          </Layout>
        </SessionProvider>
      </BrowserRouter>
    </LocaleProvider>
  </StrictMode>,
);
