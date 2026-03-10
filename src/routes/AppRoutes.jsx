import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "../pages/Dashboard";
import AddPatient from "../pages/patients/AddPatient";
import ViewPatients from "../pages/patients/ViewPatient";
import AddMedicine from "../pages/medicines/AddMedicine";
import ViewMedicines from "../pages/medicines/ViewMedicine";
import CreateBill from "../pages/billing/CreateBill";
import StockCheck from "../pages/stock/StockCheck";
import SalesReport from "../pages/report/SalesReport";

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/add-patient" element={<AddPatient />} />
        <Route path="/view-patients" element={<ViewPatients />} />
        <Route path="/add-medicine" element={<AddMedicine />} />
        <Route path="/view-medicines" element={<ViewMedicines />} />
        <Route path="/billing" element={<CreateBill />} />
        <Route path="/stock" element={<StockCheck />} />
        <Route path="/report" element={<SalesReport/>}/>
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;