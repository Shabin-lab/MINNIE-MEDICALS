import { gql, useQuery } from "@apollo/client";
import { useState } from "react";

/* ===================== QUERY ===================== */

const GET_BILLS = gql`
  query {
    bills(order_by: { created_at: desc }) {
      id
      patient{
      name
      contact
      }
      grand_total
      created_at
      bill_items {
        id
        quantity
        price
        medicine {
          name
        }
      }
    }
  }
`;

export default function SalesReport() {
  const { data, loading, error } = useQuery(GET_BILLS);

  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  if (loading) return <p className="p-6">Loading Sales...</p>;
  if (error) return <p className="p-6 text-red-500">Error loading sales</p>;

  const bills = data?.bills || [];

  /* ===================== FILTER ===================== */

  const filteredBills = bills.filter((bill) => {
    const matchesSearch = bill.patient?.name
      ?.toLowerCase()
      .includes(search.toLowerCase());

    const billDate = new Date(bill.created_at);

    const matchesFrom =
      !fromDate || billDate >= new Date(fromDate);

    const matchesTo =
      !toDate || billDate <= new Date(toDate);

    return matchesSearch && matchesFrom && matchesTo;
  });

  /* ===================== CALCULATIONS ===================== */

  const totalSales = filteredBills.reduce(
    (sum, bill) => sum + bill.grand_total,
    0
  );

  const today = new Date().toDateString();

  const todaySales = bills
    .filter(
      (bill) =>
        new Date(bill.created_at).toDateString() === today
    )
    .reduce((sum, bill) => sum + bill.grand_total, 0);

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="bg-white p-6 rounded shadow-lg">

        {/* HEADER */}
        <h2 className="text-2xl font-bold mb-6">
          💰 Sales Report
        </h2>

        {/* FILTERS */}
        <div className="flex flex-wrap gap-4 mb-6">
          <input
            type="text"
            placeholder="Search by patient name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border px-3 py-2 rounded w-64"
          />

          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="border px-3 py-2 rounded"
          />

          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="border px-3 py-2 rounded"
          />
        </div>

        {/* SUMMARY CARDS */}
        <div className="flex gap-6 mb-6">
          <div className="bg-green-100 p-4 rounded w-1/2 text-center">
            <h3 className="font-semibold">Total Sales</h3>
            <p className="text-xl font-bold">₹ {totalSales}</p>
          </div>

          <div className="bg-blue-100 p-4 rounded w-1/2 text-center">
            <h3 className="font-semibold">Today Sales</h3>
            <p className="text-xl font-bold">₹ {todaySales}</p>
          </div>
        </div>

        {/* TABLE */}
        <table className="w-full border text-center">
          <thead className="bg-gray-200">
            <tr>
              <th className="border p-2">Bill ID</th>
              <th className="border p-2">Patient</th>
              <th className="border p-2">Date</th>
              <th className="border p-2">Total</th>
              <th className="border p-2">Items</th>
            </tr>
          </thead>

          <tbody>
            {filteredBills.map((bill) => (
              <tr key={bill.id}>
                <td className="border p-2">
                  {bill.id.slice(0, 8)}
                </td>
                <td className="border p-2">
                  {bill.patient.name}
                </td>
                <td className="border p-2">
                  {new Date(
                    bill.created_at
                  ).toLocaleDateString()}
                </td>
                <td className="border p-2 font-semibold">
                  ₹ {bill.grand_total}
                </td>

                <td className="border p-2">
                  <details>
                    <summary className="cursor-pointer text-blue-600">
                      View Items
                    </summary>
                    <ul className="mt-2 text-left">
                      {bill.bill_items.map((item) => (
                        <li key={item.id}>
                          {item.medicine?.name} - {item.quantity} × ₹{item.price}
                        </li>
                      ))}
                    </ul>
                  </details>
                </td>
              </tr>
            ))}

            {filteredBills.length === 0 && (
              <tr>
                <td colSpan="5" className="p-4">
                  No Sales Found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}