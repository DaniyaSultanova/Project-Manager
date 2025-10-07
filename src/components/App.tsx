import { type FC, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import Home from 'components/Home';
import LoginPage from 'components/LoginPage';
import ProfilePage from 'components/ProfilePage';
import ProjectPage from 'components/Project/ProjectPage';
import TaskPage from 'components/Task/TaskPage';

const App: FC = () => {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));

  const handleLogin = (t: string) => {
    setToken(t);
  };

  if (!token) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <Routes>
      <Route element={<Home />} index />
      <Route element={<ProjectPage />} path="/project/:id" />
      <Route element={<ProfilePage />} path="/profile" />
      <Route element={<TaskPage />} path="/project/:id/tasks/:taskId" />
    </Routes>
  );
};

export default App;
