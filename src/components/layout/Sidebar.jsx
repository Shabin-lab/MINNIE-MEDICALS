import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Pill,
  Receipt,
  Package,
  BarChart3,
} from "lucide-react";

const Sidebar = () => {
  const menuItems = [
    { name: "Dashboard", path: "/", icon: <LayoutDashboard size={20} /> },
    { name: "Patients", path: "/view-patients", icon: <Users size={20} /> },
    { name: "Medicines", path: "/view-medicines", icon: <Pill size={20} /> },
    { name: "Billing", path: "/bill-history", icon: <Receipt size={20} /> },
    { name: "Stock", path: "/stock", icon: <Package size={20} /> },
    { name: "Report", path: "/report", icon:<BarChart3 size={20}/>},
  ];

  return (
    <div className="w-64 h-screen bg-blue-900 text-white fixed left-0 top-0 p-5">
      <h1 className="text-2xl font-bold mb-10">Medical Admin</h1>

      <ul className="space-y-4">
        {menuItems.map((item, index) => (
          <li key={index}>
            <NavLink
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 p-3 rounded-lg transition ${
                  isActive
                    ? "bg-white text-blue-900 font-semibold"
                    : "hover:bg-blue-700"
                }`
              }
            >
              {item.icon}
              {item.name}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Sidebar;