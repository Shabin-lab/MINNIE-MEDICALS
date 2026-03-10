import { gql, useQuery, useMutation } from "@apollo/client";
import { useNavigate } from "react-router-dom";

const GET_MEDICINES = gql`
  query {
    medicines(order_by: { created_at: desc }) {
      id
      name
      type
      purchased_from
      batch_no
      quantity
      unit
      hsn_code
      mfg_date
      expiry_date
      cost_price
      mrp
      sell_price
      discount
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

const ViewMedicine = () => {
  const navigate = useNavigate();
  const { loading, error, data, refetch } = useQuery(GET_MEDICINES);
  const [deleteMedicine] = useMutation(DELETE_MEDICINE);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error loading medicines</p>;

  const handleDelete = async (id) => {
    if (window.confirm("Delete this medicine?")) {
      await deleteMedicine({ variables: { id } });
      refetch();
    }
  };

  return (
    <div className="bg-white p-6 rounded shadow overflow-x-auto">
      <div className="flex justify-between mb-4">
        <h2 className="text-2xl font-bold">📋 View Medicines</h2>

        <button
          onClick={() => navigate("/add-medicine")}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          + Add Medicine
        </button>
      </div>

      <table className="min-w-full border text-sm">
        <thead className="bg-gray-200">
          <tr>
            <th className="border p-2">Name</th>
            <th className="border p-2">Type</th>
            <th className="border p-2">Qty</th>
            <th className="border p-2">Unit</th>
            <th className="border p-2">MFG</th>
            <th className="border p-2">Expiry</th>
            <th className="border p-2">MRP</th>
            <th className="border p-2">Cost</th>
            <th className="border p-2">Sell</th>
            <th className="border p-2">GST</th>
            <th className="border p-2">Discount</th>
            <th className="border p-2">Actions</th>
          </tr>
        </thead>

        <tbody>
          {data.medicines.map((med) => (
            <tr key={med.id}>
              <td className="border p-2">{med.name}</td>
              <td className="border p-2">{med.type}</td>
              <td className="border p-2">{med.quantity}</td>
              <td className="border p-2">{med.unit}</td>
              <td className="border p-2">{med.mfg_date}</td>
              <td className="border p-2">{med.expiry_date}</td>
              <td className="border p-2">₹ {med.mrp}</td>
              <td className="border p-2">₹ {med.cost_price}</td>
              <td className="border p-2">₹ {med.sell_price}</td>
              <td className="border p-2">{med.gst}%</td>
              <td className="border p-2">{med.discount}%</td>
              <td className="border p-2">
                <button
                  onClick={() => handleDelete(med.id)}
                  className="bg-red-600 text-white px-2 py-1 rounded"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ViewMedicine;