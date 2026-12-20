import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import logoUntag from './assets/logo-untag.webp';
import { AppLayoutTemplate } from './components/templates';
import { Skeleton } from './components/atoms';
import { LoginPage } from './pages/LoginPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

/* Muat halaman sekunder secara dinamis (code splitting) agar bundel awal ringan */
const SearchCoursePage = lazy(() =>
  import('./pages/SearchCoursePage').then((m) => ({
    default: m.SearchCoursePage,
  }))
);
const CoursePreviewPage = lazy(() =>
  import('./pages/CoursePreviewPage').then((m) => ({
    default: m.CoursePreviewPage,
  }))
);
const CourseDetailPage = lazy(() =>
  import('./pages/CourseDetailPage').then((m) => ({
    default: m.CourseDetailPage,
  }))
);
const MaterialPage = lazy(() =>
  import('./pages/MaterialPage').then((m) => ({
    default: m.MaterialPage,
  }))
);
const QuizPage = lazy(() =>
  import('./pages/QuizPage').then((m) => ({
    default: m.QuizPage,
  }))
);
const TaskListPage = lazy(() =>
  import('./pages/TaskListPage').then((m) => ({
    default: m.TaskListPage,
  }))
);
const TaskSubmitPage = lazy(() =>
  import('./pages/TaskSubmitPage').then((m) => ({
    default: m.TaskSubmitPage,
  }))
);
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((m) => ({
    default: m.ProfilePage,
  }))
);
const DiscussionPage = lazy(() =>
  import('./pages/DiscussionPage').then((m) => ({
    default: m.DiscussionPage,
  }))
);
const GradesPage = lazy(() =>
  import('./pages/GradesPage').then((m) => ({
    default: m.GradesPage,
  }))
);
import {
  MOCK_COURSE_CATALOG,
  MOCK_DISCUSSIONS,
  MOCK_ENROLLED_COURSES,
  MOCK_GRADES,
  MOCK_STUDENT,
  MOCK_TASKS,
} from './data/mockElitagData';

/* Sesi disimpan di sessionStorage (per tab) agar halaman setelah login
   tetap bisa dimuat ulang, misalnya saat diuji Lighthouse mode Navigation. */
const SESSION_KEY = 'elitag-session';

function readStoredSession() {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStoredSession(user) {
  try {
    if (user) {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
    } else {
      window.sessionStorage.removeItem(SESSION_KEY);
    }
  } catch {
    /* penyimpanan tidak tersedia: sesi berlaku di memori saja */
  }
}

const ROUTES = {
  LOGIN: '#/masuk',
  HOME: '#/beranda',
  SEARCH: '#/cari',
  COURSE_PREVIEW: '#/pratinjau-kelas',
  COURSE_DETAIL: '#/kelas',
  MATERIAL: '#/materi',
  QUIZ: '#/kuis',
  FORUM: '#/kelas/diskusi',
  FORUM_ALT: '#/diskusi',
  FORUM_LEGACY: '#/forum',
  GRADES: '#/nilai',
  COURSE_GRADES: '#/kelas/nilai',
  TASKS: '#/tugas',
  TASK_SUBMIT: '#/tugas/kumpul',
  PROFILE: '#/profil',
};

function parseHash() {
  const rawHash = window.location.hash || ROUTES.LOGIN;
  const [path, queryString = ''] = rawHash.split('?');
  const params = new URLSearchParams(queryString);
  return {
    path,
    query: params.get('q') || '',
    courseFilter: params.get('mk') || '',
  };
}

export default function App() {
  const [location, setLocation] = useState(parseHash);
  const [sessionUser, setSessionUser] = useState(readStoredSession);
  const [studentProfile, setStudentProfile] = useState(MOCK_STUDENT);
  const [enrolledCourses, setEnrolledCourses] = useState(MOCK_ENROLLED_COURSES);
  const [tasks, setTasks] = useState(MOCK_TASKS);
  const [discussionsByCourse, setDiscussionsByCourse] =
    useState(MOCK_DISCUSSIONS);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [completedMaterialIds, setCompletedMaterialIds] = useState([
    'meet-pw-01',
  ]);
  const [quizResults, setQuizResults] = useState({});

  useEffect(() => {
    writeStoredSession(sessionUser);
  }, [sessionUser]);

  useEffect(() => {
    if (!window.location.hash) {
      window.location.hash = ROUTES.LOGIN;
    }

    function handleHashChange() {
      setLocation(parseHash());
    }

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);


  const liveAcademicStats = useMemo(() => {
    const completedTasksCount = tasks.filter(
      (item) =>
        item.type === 'task' &&
        (item.status === 'Sudah Dikumpulkan' || item.status === 'Dinilai')
    ).length;

    const quizScores = Object.values(quizResults).map((entry) => entry.score);
    const averageQuizScore =
      quizScores.length > 0
        ? Math.round(
            quizScores.reduce((sum, score) => sum + score, 0) /
              quizScores.length
          )
        : (studentProfile?.academicStats?.averageQuizScore ?? 88);

    return {
      enrolledCourses: enrolledCourses.length,
      completedTasks: completedTasksCount,
      averageQuizScore,
      attendanceRate: studentProfile.academicStats.attendanceRate,
    };
  }, [enrolledCourses, tasks, quizResults, studentProfile]);

  function navigate(nextRoute) {
    window.location.hash = nextRoute;
    const [path, queryString = ''] = nextRoute.split('?');
    const params = new URLSearchParams(queryString);
    setLocation({
      path,
      query: params.get('q') || '',
      courseFilter: params.get('mk') || '',
    });
  }

  function handleLoginSuccess(user) {
    setSessionUser({
      ...user,
      name: studentProfile.name,
    });
    navigate(ROUTES.HOME);
  }

  function handleUpdateProfile(updatedProfile) {
    setStudentProfile(updatedProfile);
    setSessionUser((prev) =>
      prev
        ? {
            ...prev,
            name: updatedProfile.name,
            identifier: updatedProfile.email,
          }
        : prev
    );
  }

  function handleLogout() {
    setSessionUser(null);
    setSelectedCourse(null);
    setSelectedActivity(null);
    setSelectedTaskId(null);
    navigate(ROUTES.LOGIN);
  }

  function handleOpenCourse(course) {
    setSelectedCourse(course);
    navigate(ROUTES.COURSE_DETAIL);
  }

  function handleOpenCoursePreview(course) {
    setSelectedCourse(course);
    navigate(ROUTES.COURSE_PREVIEW);
  }

  function handleJoinCourse(course) {
    if (!course) return;
    setEnrolledCourses((prev) =>
      prev.some((item) => item.id === course.id)
        ? prev
        : [...prev, { ...course, progress: 0 }]
    );
    setSelectedCourse(course);
    navigate(ROUTES.COURSE_DETAIL);
  }

  function handleLeaveCourse(course) {
    if (!course) return;
    setEnrolledCourses((prev) => prev.filter((item) => item.id !== course.id));
    setSelectedCourse(null);
    navigate(ROUTES.HOME);
  }

  function handleOpenMaterial(payload) {
    setSelectedCourse(payload.course);
    setSelectedActivity(payload.material);
    navigate(ROUTES.MATERIAL);
  }

  function handleToggleMaterialComplete(materialId) {
    setCompletedMaterialIds((prev) => {
      const exists = prev.includes(materialId);
      return exists
        ? prev.filter((id) => id !== materialId)
        : [...prev, materialId];
    });
  }

  function handleOpenTasksFromCourse(course) {
    const query = course?.title
      ? `?mk=${encodeURIComponent(course.title)}`
      : '';
    navigate(`${ROUTES.TASKS}${query}`);
  }

  function handleOpenQuiz(payload) {
    setSelectedCourse(payload.course);
    setSelectedActivity(payload.quiz);
    navigate(ROUTES.QUIZ);
  }

  function handleOpenQuizFromTasks(taskItem) {
    const matchedCourse =
      MOCK_COURSE_CATALOG.find((item) => item.id === taskItem.courseId) ||
      MOCK_COURSE_CATALOG[0];
    setSelectedCourse(matchedCourse);
    setSelectedActivity({
      id: taskItem.id,
      title: taskItem.title,
    });
    navigate(ROUTES.QUIZ);
  }

  function handleSubmitQuiz(resultSummary) {
    const activeCourse =
      selectedCourse || enrolledCourses[0] || MOCK_COURSE_CATALOG[0];
    setQuizResults((prev) => ({
      ...prev,
      [resultSummary.quizId]: {
        ...resultSummary,
        courseId: activeCourse.id,
        courseCode: activeCourse.code,
        courseName: activeCourse.title,
      },
    }));
  }

  function handleOpenForum(payload) {
    setSelectedCourse(payload.course);
    setSelectedActivity(payload.forum);
    navigate(ROUTES.FORUM);
  }

  function handleOpenGradesFromCourse(course) {
    setSelectedCourse(course);
    navigate(ROUTES.COURSE_GRADES);
  }

  function handleThreadsChange(courseId, updatedThreads) {
    setDiscussionsByCourse((prev) => ({
      ...prev,
      [courseId]: updatedThreads,
    }));
  }

  function handleOpenTaskSubmit(task) {
    setSelectedTaskId(task?.id || null);
    const targetRoute = task?.id
      ? `${ROUTES.TASKS}/${task.id}`
      : ROUTES.TASK_SUBMIT;
    navigate(targetRoute);
  }

  function handleSubmitTask(taskId, newSubmissionEntry) {
    setTasks((prev) =>
      prev.map((item) => {
        if (item.id !== taskId) return item;
        const previousHistory = (item.submissionHistory || []).map((entry) => ({
          ...entry,
          version: entry.version.replace(' (Aktif)', ''),
        }));
        return {
          ...item,
          status: 'Sudah Dikumpulkan',
          tabGroup: 'selesai',
          remainingTimeText: `Dikumpulkan ${newSubmissionEntry.submittedAt}`,
          submittedFile: newSubmissionEntry.fileName,
          submissionHistory: [newSubmissionEntry, ...previousHistory],
        };
      })
    );
  }

  let activeScreen = null;

  /* Halaman E01 Masuk */
  if (!sessionUser || location.path === ROUTES.LOGIN) {
    activeScreen = (
      <LoginPage logoSrc={logoUntag} onLoginSuccess={handleLoginSuccess} />
    );
  } else if (location.path === ROUTES.HOME) {
    /* Halaman E02 Beranda */
    activeScreen = (
      <HomePage
        studentName={studentProfile.name}
        enrolledCourses={enrolledCourses}
        tasks={tasks}
        logoSrc={logoUntag}
        onNavigate={navigate}
        onOpenCourse={handleOpenCourse}
        onOpenTaskSubmit={handleOpenTaskSubmit}
      />
    );
  } else if (location.path === ROUTES.SEARCH) {
    /* Halaman E03 Cari Mata Kuliah */
    activeScreen = (
      <SearchCoursePage
        key={location.query}
        initialQuery={location.query}
        enrolledCourseIds={enrolledCourses.map((course) => course.id)}
        logoSrc={logoUntag}
        onNavigate={navigate}
        onSelectCourse={handleOpenCoursePreview}
      />
    );
  } else if (location.path === ROUTES.COURSE_PREVIEW) {
    /* Halaman E04 Pratinjau dan Gabung Kelas */
    const previewCourse = selectedCourse || MOCK_COURSE_CATALOG[0];
    const isAlreadyEnrolled = enrolledCourses.some(
      (item) => item.id === previewCourse.id
    );

    activeScreen = (
      <CoursePreviewPage
        course={previewCourse}
        isEnrolled={isAlreadyEnrolled}
        logoSrc={logoUntag}
        onNavigate={navigate}
        onBack={() => navigate(ROUTES.SEARCH)}
        onJoinCourse={handleJoinCourse}
        onOpenCourse={handleOpenCourse}
      />
    );
  } else if (location.path === ROUTES.COURSE_DETAIL) {
    /* Halaman E05 Halaman Kelas */
    const activeCourse =
      selectedCourse || enrolledCourses[0] || MOCK_COURSE_CATALOG[0];

    activeScreen = (
      <CourseDetailPage
        course={activeCourse}
        completedMaterialIds={completedMaterialIds}
        logoSrc={logoUntag}
        onNavigate={navigate}
        onBack={() => navigate(ROUTES.HOME)}
        onOpenMaterial={handleOpenMaterial}
        onOpenTasks={handleOpenTasksFromCourse}
        onOpenQuiz={handleOpenQuiz}
        onOpenForum={handleOpenForum}
        onOpenGrades={handleOpenGradesFromCourse}
        onLeaveCourse={handleLeaveCourse}
      />
    );
  } else if (location.path === ROUTES.MATERIAL) {
    /* Halaman E06 Materi Pertemuan */
    const activeCourse =
      selectedCourse || enrolledCourses[0] || MOCK_COURSE_CATALOG[0];
    const materialId = selectedActivity?.id || 'act-pw-m1';

    activeScreen = (
      <MaterialPage
        course={activeCourse}
        material={selectedActivity}
        isCompleted={completedMaterialIds.includes(materialId)}
        logoSrc={logoUntag}
        onNavigate={navigate}
        onBack={() => navigate(ROUTES.COURSE_DETAIL)}
        onToggleComplete={handleToggleMaterialComplete}
      />
    );
  } else if (location.path === ROUTES.QUIZ) {
    /* Halaman E09 Pengerjaan Kuis */
    const activeCourse =
      selectedCourse || enrolledCourses[0] || MOCK_COURSE_CATALOG[0];
    const quizId = selectedActivity?.id || 'act-pw-q1';

    activeScreen = (
      <QuizPage
        key={quizId}
        course={activeCourse}
        quiz={selectedActivity}
        savedResult={quizResults[quizId] || null}
        logoSrc={logoUntag}
        onNavigate={navigate}
        onBack={() => navigate(ROUTES.COURSE_DETAIL)}
        onSubmitQuiz={handleSubmitQuiz}
      />
    );
  } else if (
    location.path === ROUTES.FORUM ||
    location.path === ROUTES.FORUM_ALT ||
    location.path === ROUTES.FORUM_LEGACY
  ) {
    /* Halaman E11 Forum Diskusi (#/kelas/diskusi, #/diskusi, atau #/forum) */
    const activeCourse =
      selectedCourse || enrolledCourses[0] || MOCK_COURSE_CATALOG[0];
    const courseThreads =
      discussionsByCourse[activeCourse.id] || discussionsByCourse.default;

    activeScreen = (
      <DiscussionPage
        key={activeCourse.id}
        course={activeCourse}
        studentName={studentProfile.name}
        initialThreads={courseThreads}
        logoSrc={logoUntag}
        onNavigate={navigate}
        onBack={() => navigate(ROUTES.COURSE_DETAIL)}
        onThreadsChange={handleThreadsChange}
      />
    );
  } else if (
    location.path === ROUTES.GRADES ||
    location.path === ROUTES.COURSE_GRADES
  ) {
    /* Halaman E12 Nilai & Umpan Balik (#/nilai atau #/kelas/nilai) */
    const fromCourse = location.path === ROUTES.COURSE_GRADES;
    const initialCourseId = fromCourse
      ? selectedCourse?.id || 'mk-pw-01'
      : 'semua';

    activeScreen = (
      <GradesPage
        key={initialCourseId}
        grades={MOCK_GRADES}
        quizResults={quizResults}
        initialCourseId={initialCourseId}
        fromCourse={fromCourse}
        logoSrc={logoUntag}
        onNavigate={navigate}
        onBackToCourse={() => navigate(ROUTES.COURSE_DETAIL)}
        onBackToHome={() => navigate(ROUTES.HOME)}
      />
    );
  } else if (location.path === ROUTES.TASKS) {
    /* Halaman E07 Daftar Tugas & Tenggat */
    activeScreen = (
      <TaskListPage
        key={location.courseFilter}
        tasks={tasks}
        initialCourseFilter={location.courseFilter}
        logoSrc={logoUntag}
        onNavigate={navigate}
        onOpenTask={handleOpenTaskSubmit}
        onOpenQuiz={handleOpenQuizFromTasks}
      />
    );
  } else if (
    location.path === ROUTES.TASK_SUBMIT ||
    location.path.startsWith(`${ROUTES.TASKS}/`)
  ) {
    /* Halaman E08 Detail & Pengumpulan Tugas (#/tugas/kumpul atau #/tugas/:id) */
    const slug = location.path.replace(`${ROUTES.TASKS}/`, '');
    const resolvedTaskId =
      slug && slug !== 'kumpul' ? slug : selectedTaskId || tasks[0]?.id;
    const resolvedTask =
      tasks.find((item) => item.id === resolvedTaskId) || tasks[0];

    activeScreen = (
      <TaskSubmitPage
        key={resolvedTask.id}
        task={resolvedTask}
        logoSrc={logoUntag}
        onNavigate={navigate}
        onBack={() => navigate(ROUTES.TASKS)}
        onSubmitTask={handleSubmitTask}
      />
    );
  } else if (location.path === ROUTES.PROFILE) {
    /* Halaman E10 Profil Mahasiswa & Edit Profil */
    activeScreen = (
      <ProfilePage
        studentProfile={studentProfile}
        academicStats={liveAcademicStats}
        logoSrc={logoUntag}
        onNavigate={navigate}
        onUpdateProfile={handleUpdateProfile}
        onLogout={handleLogout}
      />
    );
  } else {
    /* Rute tidak dikenal */
    activeScreen = (
      <NotFoundPage
        logoSrc={logoUntag}
        onNavigate={navigate}
        onGoHome={() => navigate(ROUTES.HOME)}
      />
    );
  }

  const routeFallback = (
    <AppLayoutTemplate
      activeNav="beranda"
      onNavigate={navigate}
      logoSrc={logoUntag}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-16)',
        }}
        aria-busy="true"
        aria-label="Memuat halaman"
      >
        <Skeleton variant="text" width="45%" height="28px" />
        <Skeleton variant="rect" width="100%" height="160px" />
      </div>
    </AppLayoutTemplate>
  );

  return <Suspense fallback={routeFallback}>{activeScreen}</Suspense>;
}
