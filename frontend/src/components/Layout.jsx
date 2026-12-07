import Navbar from "./Navbar/Navbar";
import { Outlet } from "react-router-dom";

function Layout() {
  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
      }}
    >
      {/* Left Sidebar */}
      <div
        style={{
          width: "250px",
        }}
      >
        <Navbar />
      </div>

      {/* Right Content Area */}
      <div
        style={{
          flex: 1,
          overflow: "hidden",
        }}
      >
        <Outlet />
      </div>
    </div>
  );
}

export default Layout;