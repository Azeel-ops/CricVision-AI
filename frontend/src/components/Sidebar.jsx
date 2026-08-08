import {
  FaChartLine,
  FaUsers,
  FaUser,
  FaBalanceScale,
  FaMapMarkerAlt,
  FaRobot,
  FaBroadcastTower
} from "react-icons/fa";

import { NavLink } from "react-router-dom";
import "./../styles/dashboard.css";

function Sidebar() {
  return (
    <div className="sidebar">
      <h2 className="logo">🏏 CricVision</h2>

      <nav className="sidebar-nav">
        <NavLink to="/" className="sidebar-link">
          <FaChartLine />
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/teams" className="sidebar-link">
          <FaUsers />
          <span>Teams</span>
        </NavLink>

        <NavLink to="/players" className="sidebar-link">
          <FaUser />
          <span>Players</span>
        </NavLink>

        <NavLink to="/head-to-head" className="sidebar-link">
          <FaBalanceScale />
          <span>Head-to-Head</span>
        </NavLink>

        <NavLink to="/venues" className="sidebar-link">
          <FaMapMarkerAlt />
          <span>Venues</span>
        </NavLink>

        <NavLink to="/live-matches" className="sidebar-link">
          <FaBroadcastTower />
          <span>Live Matches</span>
        </NavLink>

        <NavLink to="/ai-insights" className="sidebar-link">
          <FaRobot />
          <span>AI Insights</span>
        </NavLink>
      </nav>
    </div>
  );
}

export default Sidebar;