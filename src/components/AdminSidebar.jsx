import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FiMenu,
  FiHome,
  FiUsers,
  FiClipboard,
  FiBarChart2,
  FiSettings
} from "react-icons/fi";
import "./AdminSidebar.css";

export default function AdminSidebar() {
  const [open, setOpen] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  const menu = [
    { label: "Dashboard", icon: <FiHome />, path: "/admin" },
    { label: "Providers", icon: <FiUsers />, path: "/admin/providers" },
    { label: "Requests", icon: <FiClipboard />, path: "/admin/requests" },
    { label: "Reports", icon: <FiBarChart2 />, path: "/admin/reports" },
    { label: "Settings", icon: <FiSettings />, path: "/admin/settings" },
  ];

  return (
    <div className={open ? "admin-sidebar open" : "admin-sidebar"}>
     
      <div className="sidebar-top">
        <button className="menu-btn" onClick={() => setOpen(!open)}>
          <FiMenu size={20} />
        </button>
        {open && <h2 className="title">Admin</h2>}
      </div>

     
      <div className="sidebar-menu">
        {menu.map((item, i) => (
          <div
            key={i}
            className={
              location.pathname === item.path
                ? "sidebar-item active"
                : "sidebar-item"
            }
            onClick={() => navigate(item.path)}
          >
            <span className="icon">{item.icon}</span>
            {open && <span className="text">{item.label}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
