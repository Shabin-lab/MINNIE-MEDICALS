import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Sidebar from "./components/layout/Sidebar";
import Dashboard from "./pages/Dashboard";
import ViewPatient from "./pages/patients/ViewPatient";
import AddPatient from "./pages/patients/AddPatient";
import ViewMedicine from "./pages/medicines/ViewMedicine";
import AddMedicine from "./pages/medicines/AddMedicine";
import BillHistory from "./pages/billing/BillHistory";
import CreateBill from "./pages/billing/CreateBill";
import StockCheck from "./pages/stock/StockCheck";
import SalesReport from "./pages/report/SalesReport";

function App() {
  return (
    
      <div className="flex">
        <Sidebar />

        <div className="ml-64 p-6 w-full bg-gray-100 min-h-screen">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/view-patients" element={<ViewPatient/>}/>
            <Route path="/add-patient" element={<AddPatient/>}/>
            <Route path="/view-medicines" element= {<ViewMedicine/>}/>
            <Route path="/add-medicine" element={<AddMedicine/>}/>
            <Route path="/bill-history" element={<BillHistory/>} />
            <Route path="/create-bill" element={<CreateBill/>}/>
            <Route path="/stock" element={<StockCheck/>} />
            <Route path="/report" element={<SalesReport/>}/>
          </Routes>
        </div>
      </div>
    
  );
}

export default App;