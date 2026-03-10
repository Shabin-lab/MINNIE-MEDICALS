import { useQuery, gql } from "@apollo/client";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

/* ===================== QUERY ===================== */

const GET_BILLS = gql`
  query {
    bills(order_by: { created_at: desc }) {
      id
      created_at
      subtotal
      gst_total
      grand_total
      patient {
        name
        contact
      }
      bill_items {
        id
        quantity
        price
        total
        medicine {
          name
        }
      }
    }
  }
`;

export default function BillHistory() {
  const navigate = useNavigate();
  const { data, loading } = useQuery(GET_BILLS);
  const [selectedBill, setSelectedBill] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  if (loading) return <p>Loading...</p>;

  const handlePrint = (bill) => {
    setSelectedBill(bill);
    setTimeout(() => {
      window.print();
    }, 400);
  };

  /* ===================== SEARCH FILTER ===================== */

  const filteredBills = data?.bills?.filter((bill) => {
    const search = searchTerm.toLowerCase();

    return (
      bill.id.toLowerCase().includes(search) ||
      bill.patient?.name?.toLowerCase().includes(search) ||
      bill.patient?.contact?.toLowerCase().includes(search)
    );
  });

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="bg-white p-6 rounded shadow-lg">

        {/* ===================== HEADER ===================== */}

        <div className="flex justify-between mb-4">
          <h2 className="text-2xl font-bold">📋 Bill History</h2>

          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Search by Name / Phone / Bill ID"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border px-3 py-2 rounded w-72"
            />

            <button
              onClick={() => navigate("/create-bill")}
              className="bg-blue-500 text-white px-4 py-2 rounded"
            >
              ➕ Create Bill
            </button>
          </div>
        </div>

        {/* ===================== TABLE ===================== */}

        <table className="w-full border">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-2 border">Bill ID</th>
              <th className="p-2 border">Patient</th>
              <th className="p-2 border">Date</th>
              <th className="p-2 border">Total</th>
              <th className="p-2 border">Print</th>
            </tr>
          </thead>
          <tbody>
            {filteredBills?.map((bill) => (
              <tr key={bill.id} className="text-center">
                <td className="border p-2">
                  {bill.id.slice(0, 8)}
                </td>
                <td className="border p-2">
                  {bill.patient?.name}
                </td>
                <td className="border p-2">
                  {new Date(bill.created_at).toLocaleDateString()}
                </td>
                <td className="border p-2 font-bold">
                  ₹ {bill.grand_total}
                </td>
                <td className="border p-2">
                  <button
                    onClick={() => handlePrint(bill)}
                    className="bg-green-500 text-white px-3 py-1 rounded"
                  >
                    🖨 Print
                  </button>
                </td>
              </tr>
            ))}

            {filteredBills?.length === 0 && (
              <tr>
                <td colSpan="5" className="text-center p-4">
                  No Bills Found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ===================== PRINTABLE BILL ===================== */}

      {selectedBill && (
        <div className="print-area p-8 bg-white mt-10">
          <h1 className="text-center text-3xl font-bold mb-6">
            Minnie Medical Bill
          </h1>

          <div className="flex justify-between mb-4">
            <div>
              <p><strong>Customer:</strong> {selectedBill.patient?.name}</p>
              <p><strong>Phone:</strong> {selectedBill.patient?.contact}</p>
            </div>
            <div>
              <p><strong>Bill No:</strong> {selectedBill.id.slice(0, 8)}</p>
              <p>
                <strong>Date:</strong>{" "}
                {new Date(selectedBill.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>

          <table className="w-full border border-black text-center">
            <thead>
              <tr>
                <th className="border p-2">S.No</th>
                <th className="border p-2">Item Name</th>
                <th className="border p-2">Qty</th>
                <th className="border p-2">MRP</th>
                <th className="border p-2">Amount</th>
              </tr>
            </thead>
            <tbody>
              {selectedBill.bill_items?.length > 0 ? (
                selectedBill.bill_items.map((item, index) => (
                  <tr key={item.id}>
                    <td className="border p-2">{index + 1}</td>
                    <td className="border p-2">
                      {item.medicine?.name || "N/A"}
                    </td>
                    <td className="border p-2">{item.quantity}</td>
                    <td className="border p-2">₹ {item.price}</td>
                    <td className="border p-2">₹ {item.total}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="border p-4">
                    No Items Found
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <div className="text-right mt-6">
            <p>Total: ₹ {selectedBill.subtotal}</p>
            <p>GST: ₹ {selectedBill.gst_total}</p>
            <p className="font-bold text-lg">
              Grand Total: ₹ {selectedBill.grand_total}
            </p>
          </div>

          <p className="mt-10 text-right">Authorized Signature</p>
        </div>
      )}

      {/* ===================== PRINT CSS ===================== */}

      <style>
        {`
          @media print {
            body * {
              visibility: hidden;
            }
            .print-area, .print-area * {
              visibility: visible;
            }
            .print-area {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
            }
          }
        `}
      </style>
    </div>
  );
}