import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
// import { useEffect } from "react";

// import Login from "./components/Signing_in/Login";
// import Otp from "./components/Signing_in/Otp";
// import ProtectedRoute from "./components/Signing_in/ProtectedRoute";

import Layout from "./components/Main_layouts/Layout";
import Dashboard from "./components/Main_layouts/Dashboard";
import Booking from "./components/navlinks/Booking";
import Users from "./components/navlinks/Users";
import Cars from "./components/navlinks/Cars";
import Services from "./components/navlinks/Services";
import Baqu from "./components/navlinks/Baqu";
import Gift from "./components/navlinks/Gift";
import Points from "./components/navlinks/Points";
import Invoice from "./components/navlinks/Invoice";
import Manage_message from "./components/navlinks/Manage_message";
import Manage_bikers from "./components/navlinks/Manage_bikers";
import EditBiker from "./components/navlinks/Bikers_tabs/EditBikers";

function App() {

  // useEffect(() => {
  //   const handlePageShow = () => {
  //     const token = localStorage.getItem("auth_token");

  //     if (!token && window.location.pathname.startsWith("/admin")) {
  //       window.location.replace("/");
  //     }
  //   };

  //   window.addEventListener("pageshow", handlePageShow);

  //   return () => {
  //     window.removeEventListener("pageshow", handlePageShow);
  //   };
  // }, []);

  return (
    <BrowserRouter>
      <Routes>

        {/* Public routes - temporarily disabled */}
        {/* <Route path="/" element={<Login />} /> */}
        {/* <Route path="/otp" element={<Otp />} /> */}

        {/* Redirect directly to Admin */}
        <Route path="/" element={<Navigate to="/admin" replace />} />

        {/* Protected routes - temporarily disabled */}
        {/* <Route element={<ProtectedRoute />}> */}

          {/* Layout contains Navbar, Sidebar and Outlet */}
          <Route path="/admin" element={<Layout />}>

            {/* /admin → /admin/dashboard */}
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="booking" element={<Booking />} />
            <Route path="users" element={<Users />} />
            <Route path="cars" element={<Cars />} />
            <Route path="services" element={<Services />} />
            <Route path="baqu" element={<Baqu />} />
            <Route path="gift" element={<Gift />} />
            <Route path="points" element={<Points />} />
            <Route path="invoice" element={<Invoice />} />
            <Route path="manage_message" element={<Manage_message />} />
            <Route path="manage_bikers" element={<Manage_bikers />} />
            <Route path="bikersetting/:id/BIKER" element={<EditBiker />} />
          </Route>

        {/* </Route> */}
      </Routes>
    </BrowserRouter>
  );
}
export default App;