import { gql, useQuery, useMutation } from "@apollo/client";
import { useState } from "react";
import toast from "react-hot-toast";

/* ===================== QUERIES ===================== */

const GET_MEDICINES = gql`
  query {
    medicines(order_by: { name: asc }) {
      id
      name
      quantity
      sell_price
      expiry_date
      batch_no
      gst
    }
  }
`;

const DELETE_MEDICINE = gql`
  mutation DeleteMedicine($id: uuid!) {
    delete_medicines_by_pk(id: $id) {
      id
    }
  }
`;

const UPDATE_STOCK = gql`
  mutation UpdateStock($id: uuid!, $quantity: Int!) {
    update_medicines_by_pk(
      pk_columns: { id: $id }
      _set: { quantity: $quantity }
    ) {
      id
      quantity
    }
  }
`;

/* ===================== COMPONENT ===================== */

export default function StockCheck() {
  const { data, loading, error, refetch } = useQuery(GET_MEDICINES);
  const [deleteMedicine] = useMutation(DELETE_MEDICINE);
  const [updateStock] = useMutation(UPDATE_STOCK);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  if (loading) return <p className="p-6">Loading Stock...</p>;
  if (error) return <p className="p-6 text-red-500">Error loading data</p>;

  const medicines = data?.medicines || [];

  /* ===================== FILTER LOGIC ===================== */

  const today = new Date();
  const thirtyDaysLater = new Date();
  thirtyDaysLater.setDate(today.getDate() + 30);

  const filteredData = medicines.filter((med) => {
    const matchesSearch = med.name
      .toLowerCase()
      .includes(search.toLowerCase());

    if (filter === "LOW")
      return matchesSearch && med.quantity > 0 && med.quantity < 10;

    if (filter === "OUT")
      return matchesSearch && med.quantity === 0;

    if (filter === "EXPIRING")
      return (
        matchesSearch &&
        med.expiry_date &&
        new Date(med.expiry_date) <= thirtyDaysLater
      );

    return matchesSearch;
  });

  /* ===================== ACTIONS ===================== */

  const handleDelete = (id) => {
    toast((t) => (
      <div className="flex flex-col gap-2">
        <p className="font-semibold">Delete this medicine?</p>
        <div className="flex gap-2 justify-end">
          <button
            onClick={() => toast.dismiss(t.id)}
            className="px-3 py-1 bg-gray-300 rounded"
          >
            Cancel
          </button>

          <button
            onClick={async () => {
              try {
                await deleteMedicine({ variables: { id } });
                toast.success("Medicine deleted successfully!");
                refetch();
              } catch (err) {
                toast.error("Delete failed!");
              }
              toast.dismiss(t.id);
            }}
            className="px-3 py-1 bg-red-500 text-white rounded"
          >
            Delete
          </button>
        </div>
      </div>
    ), { duration: 6000 });
  };

  const handleUpdateStock = (med) => {
    toast((t) => {
      let inputValue = med.quantity;

      return (
        <div className="flex flex-col gap-3">
          <p className="font-semibold">
            Update Stock for {med.name}
          </p>

          <input
            type="number"
            defaultValue={med.quantity}
            onChange={(e) => (inputValue = e.target.value)}
            className="border px-3 py-1 rounded"
          />

          <div className="flex justify-end gap-2">
            <button
              onClick={() => toast.dismiss(t.id)}
              className="px-3 py-1 bg-gray-300 rounded"
            >
              Cancel
            </button>

            <button
              onClick={async () => {
                const parsedQty = parseInt(inputValue);

                if (isNaN(parsedQty) || parsedQty < 0) {
                  toast.error("Invalid quantity!");
                  return;
                }

                try {
                  await updateStock({
                    variables: { id: med.id, quantity: parsedQty },
                  });

                  toast.success("Stock updated successfully!");
                  refetch();
                } catch (err) {
                  toast.error("Stock update failed!");
                }

                toast.dismiss(t.id);
              }}
              className="px-3 py-1 bg-yellow-500 text-white rounded"
            >
              Update
            </button>
          </div>
        </div>
      );
    }, { duration: 6000 });
  };

  const handleEdit = (med) => {
    toast("Connect Edit button with Create/Edit page");
  };

  /* ===================== COUNTS ===================== */

  const lowStockCount = medicines.filter(
    (m) => m.quantity > 0 && m.quantity < 10
  ).length;

  const outOfStockCount = medicines.filter(
    (m) => m.quantity === 0
  ).length;

  const expiringCount = medicines.filter(
    (m) =>
      m.expiry_date &&
      new Date(m.expiry_date) <= thirtyDaysLater
  ).length;

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="bg-white p-6 rounded shadow-lg">

        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">📦 Stock Management</h2>

          <input
            type="text"
            placeholder="Search medicine..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border px-3 py-2 rounded w-64"
          />
        </div>

        {/* FILTER BUTTONS */}
        <div className="flex gap-3 mb-4">
          {["ALL", "LOW", "OUT", "EXPIRING"].map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`px-4 py-2 rounded ${filter === type
                  ? "bg-blue-500 text-white"
                  : "bg-gray-200"
                }`}
            >
              {type === "ALL" && "All"}
              {type === "LOW" && "Low Stock"}
              {type === "OUT" && "Out Of Stock"}
              {type === "EXPIRING" && "Expiring Soon"}
            </button>
          ))}
        </div>

        {/* SUMMARY */}
        <div className="flex gap-6 mb-6">
          <div className="bg-yellow-100 p-4 rounded w-1/3 text-center">
            Low Stock: {lowStockCount}
          </div>
          <div className="bg-red-100 p-4 rounded w-1/3 text-center">
            Out Of Stock: {outOfStockCount}
          </div>
          <div className="bg-orange-100 p-4 rounded w-1/3 text-center">
            Expiring Soon: {expiringCount}
          </div>
        </div>

        {/* TABLE */}
        <table className="w-full border text-center">
          <thead className="bg-gray-200">
            <tr>
              <th className="border p-2">Name</th>
              <th className="border p-2">Batch</th>
              <th className="border p-2">Expiry</th>
              <th className="border p-2">Qty</th>
              <th className="border p-2">Price</th>
              <th className="border p-2">Status</th>
              <th className="border p-2">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredData.map((med) => (
              <tr key={med.id}>
                <td className="border p-2">{med.name}</td>
                <td className="border p-2">{med.batch_no}</td>
                <td className="border p-2">
                  {med.expiry_date
                    ? new Date(med.expiry_date).toLocaleDateString()
                    : "-"}
                </td>
                <td className="border p-2">{med.quantity}</td>
                <td className="border p-2">₹ {med.sell_price}</td>
                <td className="border p-2">
                  {med.quantity === 0 ? (
                    <span className="text-red-600 font-semibold">
                      Out
                    </span>
                  ) : med.quantity < 10 ? (
                    <span className="text-yellow-600 font-semibold">
                      Low
                    </span>
                  ) : (
                    <span className="text-green-600 font-semibold">
                      In Stock
                    </span>
                  )}
                </td>
                <td className="border p-2 space-x-2">
                  <button
                    onClick={() => handleEdit(med)}
                    className="bg-blue-500 text-white px-2 py-1 rounded"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleUpdateStock(med)}
                    className="bg-yellow-500 text-white px-2 py-1 rounded"
                  >
                    Update
                  </button>
                  <button
                    onClick={() => handleDelete(med.id)}
                    className="bg-red-500 text-white px-2 py-1 rounded"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {filteredData.length === 0 && (
              <tr>
                <td colSpan="7" className="p-4">
                  No Medicines Found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}