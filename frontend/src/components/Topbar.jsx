import { FaBell, FaSearch } from "react-icons/fa";
import "./../styles/dashboard.css";

function Topbar() {
  return (
    <header className="topbar">
      <div>
        <h1>Dashboard</h1>
        <p>Welcome to CricVision AI Analytics</p>
      </div>

      <div className="topbar-actions">
        <div className="search-box">
          <FaSearch />
          <input type="text" placeholder="Search teams or players..." />
        </div>

        <button className="notification-button">
          <FaBell />
        </button>

        <div className="profile">
          <div className="profile-avatar">A</div>

          <div>
            <strong>Azeel</strong>
            <span>Administrator</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Topbar;