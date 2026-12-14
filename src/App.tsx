import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { NavSection } from './types/productivity';
import { AppShell } from './components/AppShell';
import { ToastContainer } from './components/ToastContainer';
import { TaskModal } from './components/TaskModal';
import { DashboardView } from './views/DashboardView';
import { TasksView } from './views/TasksView';
import { StudyPlannerView } from './views/StudyPlannerView';
import { HabitsView } from './views/HabitsView';
import { RoutineView } from './views/RoutineView';
import { GoalsView } from './views/GoalsView';
import { AnalyticsView } from './views/AnalyticsView';
import { SettingsView } from './views/SettingsView';

function ProductivityWorkspace() {
  const { addTask } = useApp();
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [quickTaskOpen, setQuickTaskOpen] = useState(false);

  return (
    <>
      <AppShell
        activeSection={activeSection}
        onNavigate={setActiveSection}
        onQuickAddTask={() => setQuickTaskOpen(true)}
      >
        {activeSection === 'dashboard' && (
          <DashboardView
            onNavigate={setActiveSection}
            onQuickAddTask={() => setQuickTaskOpen(true)}
          />
        )}
        {activeSection === 'tasks' && <TasksView />}
        {activeSection === 'planner' && <StudyPlannerView />}
        {activeSection === 'habits' && <HabitsView />}
        {activeSection === 'routine' && <RoutineView />}
        {activeSection === 'goals' && <GoalsView />}
        {activeSection === 'analytics' && <AnalyticsView />}
        {activeSection === 'settings' && <SettingsView />}
      </AppShell>

      <TaskModal
        open={quickTaskOpen}
        onClose={() => setQuickTaskOpen(false)}
        onSave={addTask}
      />

      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <ProductivityWorkspace />
    </AppProvider>
  );
}
