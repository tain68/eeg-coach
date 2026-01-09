import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function Layout() {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto flex max-w-7xl gap-6 p-4">
        <Sidebar />
        <div className="flex-1">
          <Topbar />
          <main className="mt-4">
            <Outlet />
          </main>
          <footer className="mt-10 pb-10 text-xs text-slate-500">
            * This app provides wellness guidance and is not a medical diagnostic tool.
          </footer>
        </div>
      </div>
    </div>
  );
}
