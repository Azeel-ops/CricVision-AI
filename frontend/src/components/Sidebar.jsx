import { NavLink } from "react-router-dom";

import {
  FaChartLine,
  FaUsers,
  FaUser,
  FaBalanceScale,
  FaMapMarkerAlt,
  FaArchive,
  FaRobot
} from "react-icons/fa";

import "../styles/dashboard.css";


function Sidebar() {
  return (
    <aside className="sidebar">

      {/* LOGO */}
      <div className="sidebar-logo">
        <span>🏏</span>
        <h2>CricVision</h2>
      </div>


      {/* NAVIGATION */}
      <nav className="sidebar-menu">

        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <FaChartLine />
          <span>Dashboard</span>
        </NavLink>


        <NavLink
          to="/teams"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <FaUsers />
          <span>Teams</span>
        </NavLink>


        <NavLink
          to="/players"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <FaUser />
          <span>Players</span>
        </NavLink>


        <NavLink
          to="/head-to-head"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <FaBalanceScale />
          <span>Head-to-Head</span>
        </NavLink>


        <NavLink
          to="/venues"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <FaMapMarkerAlt />
          <span>Venues</span>
        </NavLink>


        <NavLink
          to="/match-archive"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <FaArchive />
          <span>Match Archive</span>
        </NavLink>


        <NavLink
          to="/ai-insights"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <FaRobot />
          <span>AI Insights</span>
        </NavLink>

      </nav>

    </aside>
  );
}


export default Sidebar;