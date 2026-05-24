import React, { useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import Layout from './pages/Layout';
import Dashboard from './pages/Dashboard';
import ResumeBuilder from './pages/ResumeBuilder';
import Preview from './pages/Preview';
import { useDispatch } from 'react-redux';
import api from './configs/api.js';
import { login, setLoading } from './app/features/authSlice.js';
import { Toaster } from 'react-hot-toast';

const App = () => {
  const dispatch = useDispatch();

  const getUserData = async () => {
    const token = localStorage.getItem('token');

    // Don't even attempt fetch if no token exists
    if (!token) {
      dispatch(setLoading(false));
      return;
    }

    try {
      dispatch(setLoading(true));

      const { data } = await api.get('/api/users/data');
      // ↑ No manual headers needed — interceptor handles it automatically

      if (data?.user) {
        dispatch(login({ token, user: data.user }));
      }
    } catch (error) {
      console.error('User fetch error:', error?.message || error);
      // If token is invalid/expired, clear it
      localStorage.removeItem('token');
    } finally {
      dispatch(setLoading(false));
    }
  };

  useEffect(() => {
    getUserData();
  }, []);

  return (
    <>
      <Toaster />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/app" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="builder/:resumeId" element={<ResumeBuilder />} />
        </Route>
        <Route path="/view/:resumeId" element={<Preview />} />
      </Routes>
    </>
  );
};

export default App;