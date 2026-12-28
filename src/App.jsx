import { useEffect, useMemo, useRef, useState } from 'react';
import { AmbientBackground } from './components/AmbientBackground/AmbientBackground.jsx';
import { MobileBottomNav } from './components/layout/MobileBottomNav.jsx';
import { ArrowLeftIcon, BrandLogoIcon } from './components/ui/Icons.jsx';
import { AddResourceModal } from './components/modals/AddResourceModal.jsx';
import { EditProjectModal } from './components/modals/EditProjectModal.jsx';
import { EditSkillModal } from './components/modals/EditSkillModal.jsx';
import { FocusTimerModal } from './components/modals/FocusTimerModal.jsx';
import { InternshipModal } from './components/modals/InternshipModal.jsx';
import { LogDsaModal } from './components/modals/LogDsaModal.jsx';
import { LogSessionModal } from './components/modals/LogSessionModal.jsx';
import { TaskDetailModal } from './components/modals/TaskDetailModal.jsx';
import { Sidebar } from './components/layout/Sidebar.jsx';
import roadmap from './data/roadmap.json';
import { CareerPage } from './pages/CareerPage.jsx';
import { DsaPage } from './pages/DsaPage.jsx';
import { HistoryPage } from './pages/HistoryPage.jsx';
import { InternshipsPage } from './pages/InternshipsPage.jsx';
import { LogFocusPage } from './pages/LogFocusPage.jsx';
import { ProfilePage } from './pages/ProfilePage.jsx';
import { ProgressPage } from './pages/ProgressPage.jsx';
import { ProjectsPage } from './pages/ProjectsPage.jsx';
import { ResourcesPage } from './pages/ResourcesPage.jsx';
import { RoadmapPage } from './pages/RoadmapPage.jsx';
import { SkillsPage } from './pages/SkillsPage.jsx';
import { TodayPage } from './pages/TodayPage.jsx';
import { WeeklyReviewPage } from './pages/WeeklyReviewPage.jsx';
import { getCurrentWeek } from './lib/dates.js';
import { bindCursorSpotlight } from './lib/motion.js';
import { useStore } from './lib/store.js';
import { runThemeTransition } from './lib/themeTransition.js';

const TAB_TITLES = {
  Today: 'RoadPulse',
  Roadmap: 'Roadmap',
  LogFocus: 'Log & Focus',
  DSA: 'DSA',
  Resources: 'Resources',
  Projects: 'Projects',
  Career: 'Career',
  Skills: 'Skills',
  Internships: 'Internships',
  Progress: 'Progress',
  History: 'History',
  WeeklyReview: 'Weekly Review',
  Profile: 'Profile & Backup',
};

export default function App() {
  const [state, setState] = useStore();
  const [tab, setTab] = useState('Today');
  const [tabHistory, setTabHistory] = useState([]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const shellRef = useRef(null);

  const [detailTask, setDetailTask] = useState(null);
  const [sessionTask, setSessionTask] = useState(null);
  const [editingSession, setEditingSession] = useState(null);
  const [sessionOpen, setSessionOpen] = useState(false);
  const [focusTask, setFocusTask] = useState(null);
  const [focusOpen, setFocusOpen] = useState(false);
  const [dsaOpen, setDsaOpen] = useState(false);
  const [editingDsa, setEditingDsa] = useState(null);
  const [resourceOpen, setResourceOpen] = useState(false);
  const [editingResource, setEditingResource] = useState(null);
  const [projectOpen, setProjectOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [editingSkill, setEditingSkill] = useState(null);
  const [internshipOpen, setInternshipOpen] = useState(false);
  const [editingInternship, setEditingInternship] = useState(null);

  const currentW = useMemo(() => getCurrentWeek(roadmap.weeks), []);
  const weekTasks = useMemo(
    () => roadmap.tasks.filter((t) => t.week === currentW.n),
    [currentW.n]
  );

  const toggleTheme = (event) => {
    runThemeTransition({
      event,
      fallbackSelector: '.theme-toggle-btn',
      onApply: (nextTheme) => setState((s) => ({ ...s, theme: nextTheme })),
    });
  };

  const toggleSidebar = () => {
    setState((s) => ({ ...s, sidebarCollapsed: !s.sidebarCollapsed }));
  };

  const navigateTab = (nextTab) => {
    if (tab !== nextTab) {
      setTabHistory((hist) => [...hist.slice(-19), tab]);
      setTab(nextTab);
    }
    setMobileOpen(false);
  };

  const handleMobileBack = () => {
    setMobileOpen(false);
    if (tabHistory.length === 0) {
      setTab('Today');
      return;
    }
    const prevTab = tabHistory[tabHistory.length - 1];
    setTabHistory((hist) => hist.slice(0, -1));
    setTab(prevTab);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;
      if (e.key === 't' || e.key === 'T') {
        toggleTheme();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    return bindCursorSpotlight(shellRef.current);
  }, []);

  return (
    <div ref={shellRef} className="app-shell">
      <AmbientBackground theme={state.theme || 'dark'} />
      <div className="mobile-topbar">
        <div className="mobile-brand-wrap">
          {tab !== 'Today' ? (
            <button
              type="button"
              className="mobile-back-btn"
              aria-label="Go back"
              onClick={handleMobileBack}
            >
              <ArrowLeftIcon size={16} />
            </button>
          ) : (
            <span className="mobile-brand-mark">
              <BrandLogoIcon />
            </span>
          )}
          <span className="mobile-brand">{TAB_TITLES[tab] || 'RoadPulse'}</span>
        </div>
        <span className="week-pill">W{currentW.n}/20</span>
      </div>

      <Sidebar
        activeTab={tab}
        onSelectTab={navigateTab}
        theme={state.theme || 'dark'}
        onToggleTheme={toggleTheme}
        collapsed={Boolean(state.sidebarCollapsed)}
        onToggleCollapse={toggleSidebar}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <main className="main-content">
        <div className="main-container">
          {tab === 'Today' ? (
            <TodayPage
              roadmap={roadmap}
              state={state}
              onOpenDetail={(t) => setDetailTask(t)}
              onOpenLogSession={(t) => {
                setSessionTask(t);
                setSessionOpen(true);
              }}
              onOpenFocus={(t) => {
                setFocusTask(t);
                setFocusOpen(true);
              }}
              onOpenLogDsa={() => {
                setEditingDsa(null);
                setDsaOpen(true);
              }}
            />
          ) : tab === 'Roadmap' ? (
            <RoadmapPage roadmap={roadmap} state={state} setState={setState} />
          ) : tab === 'LogFocus' ? (
            <LogFocusPage roadmap={roadmap} state={state} setState={setState} />
          ) : tab === 'DSA' ? (
            <DsaPage
              roadmap={roadmap}
              state={state}
              setState={setState}
              onAddProblem={() => {
                setEditingDsa(null);
                setDsaOpen(true);
              }}
              onEditProblem={(p) => {
                setEditingDsa(p);
                setDsaOpen(true);
              }}
            />
          ) : tab === 'Projects' ? (
            <ProjectsPage
              roadmap={roadmap}
              state={state}
              onAddProject={() => {
                setEditingProject(null);
                setProjectOpen(true);
              }}
              onEditProject={(p) => {
                setEditingProject(p);
                setProjectOpen(true);
              }}
            />
          ) : tab === 'Career' ? (
            <CareerPage roadmap={roadmap} state={state} setState={setState} />
          ) : tab === 'Skills' ? (
            <SkillsPage
              roadmap={roadmap}
              state={state}
              onEditSkill={(sk) => setEditingSkill(sk)}
            />
          ) : tab === 'Internships' ? (
            <InternshipsPage
              roadmap={roadmap}
              state={state}
              setState={setState}
              onAddApplication={() => {
                setEditingInternship(null);
                setInternshipOpen(true);
              }}
              onEditApplication={(item) => {
                setEditingInternship(item);
                setInternshipOpen(true);
              }}
            />
          ) : tab === 'Resources' ? (
            <ResourcesPage
              roadmap={roadmap}
              state={state}
              setState={setState}
              onAddResource={() => {
                setEditingResource(null);
                setResourceOpen(true);
              }}
              onEditResource={(r) => {
                setEditingResource(r);
                setResourceOpen(true);
              }}
            />
          ) : tab === 'Progress' ? (
            <ProgressPage roadmap={roadmap} state={state} />
          ) : tab === 'History' ? (
            <HistoryPage
              roadmap={roadmap}
              state={state}
              setState={setState}
              onLogSession={() => {
                setEditingSession(null);
                setSessionTask(weekTasks[0]);
                setSessionOpen(true);
              }}
              onEditSession={(s) => {
                setSessionTask(null);
                setEditingSession(s);
                setSessionOpen(true);
              }}
              onEditDsa={(p) => {
                setEditingDsa(p);
                setDsaOpen(true);
              }}
              onOpenTaskDetail={(t) => setDetailTask(t)}
            />
          ) : tab === 'WeeklyReview' ? (
            <WeeklyReviewPage roadmap={roadmap} state={state} setState={setState} />
          ) : tab === 'Profile' ? (
            <ProfilePage roadmap={roadmap} state={state} setState={setState} />
          ) : (
            <div className="placeholder-page">
              <span className="week-pill">Next Page</span>
              <h1>{tab}</h1>
              <p>Sidebar and Today are built first. Ready to build {tab} next after your review.</p>
              <button type="button" className="btn btn-primary" onClick={() => setTab('Today')}>
                Back to Today
              </button>
            </div>
          )}
        </div>
      </main>

      <MobileBottomNav
        activeTab={tab}
        mobileOpen={mobileOpen}
        onSelectTab={navigateTab}
        onToggleMore={() => setMobileOpen((o) => !o)}
      />

      <TaskDetailModal
        task={detailTask}
        state={state}
        setState={setState}
        dropdowns={roadmap.dropdowns}
        onClose={() => setDetailTask(null)}
        onLogSession={(t) => {
          setSessionTask(t);
          setSessionOpen(true);
        }}
        onStartFocus={(t) => {
          setFocusTask(t);
          setFocusOpen(true);
        }}
      />

      <LogSessionModal
        open={sessionOpen}
        onClose={() => {
          setSessionOpen(false);
          setEditingSession(null);
        }}
        initialTask={sessionTask}
        initialSession={editingSession}
        weekTasks={weekTasks}
        state={state}
        setState={setState}
      />

      <FocusTimerModal
        open={focusOpen}
        onClose={() => setFocusOpen(false)}
        initialTask={focusTask}
        weekTasks={weekTasks}
        state={state}
        setState={setState}
      />

      <LogDsaModal
        open={dsaOpen}
        onClose={() => {
          setDsaOpen(false);
          setEditingDsa(null);
        }}
        initialProblem={editingDsa}
        dropdowns={roadmap.dropdowns}
        setState={setState}
      />

      <AddResourceModal
        open={resourceOpen}
        onClose={() => {
          setResourceOpen(false);
          setEditingResource(null);
        }}
        initialResource={editingResource}
        dropdowns={roadmap.dropdowns}
        setState={setState}
      />

      <EditProjectModal
        open={projectOpen}
        project={editingProject}
        saved={editingProject && !editingProject.isCustom ? state.projectProgress?.[editingProject.id] : null}
        dropdowns={roadmap.dropdowns}
        onClose={() => {
          setProjectOpen(false);
          setEditingProject(null);
        }}
        setState={setState}
      />

      <EditSkillModal
        skill={editingSkill}
        saved={editingSkill ? state.skillProgress?.[editingSkill.id] : null}
        dropdowns={roadmap.dropdowns}
        onClose={() => setEditingSkill(null)}
        setState={setState}
      />

      <InternshipModal
        open={internshipOpen}
        onClose={() => {
          setInternshipOpen(false);
          setEditingInternship(null);
        }}
        initialItem={editingInternship}
        dropdowns={roadmap.dropdowns}
        setState={setState}
      />
    </div>
  );
}
