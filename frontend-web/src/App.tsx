import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";

import Home from "./pages/Home";
import TodayTomorrow from "./pages/TodayTomorrow";
import LiveSession from "./pages/LiveSession";
import Sessions from "./pages/Sessions";
import SessionDetail from "./pages/SessionDetail";
import BrainReport from "./pages/BrainReport";
import Trends from "./pages/Trends";
import Settings from "./pages/Settings";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/today" element={<TodayTomorrow />} />
        <Route path="/live" element={<LiveSession />} />
        <Route path="/sessions" element={<Sessions />} />
        <Route path="/sessions/:id" element={<SessionDetail />} />
        <Route path="/brain-report" element={<BrainReport />} />
        <Route path="/trends" element={<Trends />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
