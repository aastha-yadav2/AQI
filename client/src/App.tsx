import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppShell } from '@/components/layout/AppShell';
import { BreatheWiseProvider } from '@/context/BreatheWiseContext';
import { AirQualityPage } from '@/pages/AirQualityPage';
import { AssistantPage } from '@/pages/AssistantPage';
import { CommunityPage } from '@/pages/CommunityPage';
import { DailyPlanPage } from '@/pages/DailyPlanPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { IndoorAirPage } from '@/pages/IndoorAirPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { WhatIfPlannerPage } from '@/pages/WhatIfPlannerPage';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <BreatheWiseProvider>
          <Routes>
            <Route element={<AppShell />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/plan" element={<DailyPlanPage />} />
              <Route path="/what-if" element={<WhatIfPlannerPage />} />
              <Route path="/indoor" element={<IndoorAirPage />} />
              <Route path="/assistant" element={<AssistantPage />} />
              <Route path="/air-quality" element={<AirQualityPage />} />
              <Route path="/community" element={<CommunityPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BreatheWiseProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
