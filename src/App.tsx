import React, { useState } from 'react';
import { AppProvider, useApp } from './store/AppContext';
import { SplashScreen } from './components/SplashScreen';
import { AuthScreens } from './components/AuthScreens';
import { DashboardShell } from './components/DashboardShell';
import { TripsTab } from './components/TripsTab';
import { TasksShiftTab } from './components/TasksShiftTab';
import { CommsTab } from './components/CommsTab';
import { PeopleTab } from './components/PeopleTab';
import { ServicesTab } from './components/ServicesTab';

const AppContent: React.FC = () => {
  const { currentUser, activeTab } = useApp();
  const [showSplash, setShowSplash] = useState(true);

  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  if (!currentUser) {
    return <AuthScreens onReplaySplash={() => setShowSplash(true)} />;
  }

  return (
    <DashboardShell onReplaySplash={() => setShowSplash(true)}>
      {activeTab === 'trips' && <TripsTab />}
      {activeTab === 'tasks' && <TasksShiftTab />}
      {activeTab === 'comms' && <CommsTab />}
      {activeTab === 'people' && <PeopleTab />}
      {activeTab === 'services' && <ServicesTab />}
    </DashboardShell>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
