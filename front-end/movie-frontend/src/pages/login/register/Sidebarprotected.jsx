import { Outlet } from "react-router-dom";
import Sidebar from "../../../sidebar/Sidebar";
import "./SidebarLayout.css";

export default function SidebarLayout() {
  return (
    <div className="layout-container">
      <Sidebar />
      <div className="content-area">
        <Outlet />  {/* Ask / Quiz / Summary will show here */}
      </div>
    </div>
  );
}
