import { useState } from "react";
import { gql, useMutation } from "@apollo/client";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

const INSERT_MEDICINE = gql`
  mutation InsertMedicine(
    $name: String!
    $type: String!
    $purchased_from: String!
    $batch_no: String!
    $quantity: Int!
    $hsn_code: String!
    $expiry_date: date!
    $cost_price: numeric!
    $gst: Int!
    $unit: String
    $discount: float8
    $mfg_date: date
    $mrp: numeric
    $sell_price: numeric
  ) {
    insert_medicines_one(
      object: {
        name: $name
        type: $type
        purchased_from: $purchased_from
        batch_no: $batch_no
        quantity: $quantity
        hsn_code: $hsn_code
        expiry_date: $expiry_date
        cost_price: $cost_price
        gst: $gst
        unit: $unit
        discount: $discount
        mfg_date: $mfg_date
        mrp: $mrp
        sell_price: $sell_price
      }
    ) {
      id
    }
  }
`;

const AddMedicine = () => {
  const navigate = useNavigate();
  const [insertMedicine] = useMutation(INSERT_MEDICINE);

  const [formData, setFormData] = useState({
    name: "",
    type: "",
    purchased_from: "",
    batch_no: "",
    quantity: "",
    expiry_date: "",
    hsn_code: "",
    cost_price: "",
    gst: "",
    unit: "",
    discount: "",
    mfg_date: "",
    mrp: "",
    sell_price: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const toastId = toast.loading("Adding medicine...");

    try {
      await insertMedicine({
        variables: {
          name: formData.name,
          type: formData.type,
          purchased_from: formData.purchased_from,
          batch_no: formData.batch_no,
          quantity: parseInt(formData.quantity),
          expiry_date: formData.expiry_date,
          hsn_code: formData.hsn_code,
          cost_price: parseFloat(formData.cost_price),
          gst: parseInt(formData.gst),
          unit: formData.unit || null,
          discount: formData.discount ? parseFloat(formData.discount) : null,
          mfg_date: formData.mfg_date || null,
          mrp: formData.mrp ? parseFloat(formData.mrp) : null,
          sell_price: formData.sell_price ? parseFloat(formData.sell_price) : null,
        },
      });

      toast.success("💊 Medicine Added Successfully!", { id: toastId });
      navigate("/view-medicines");
    } catch (err) {
      console.error(err);
      toast.error("❌ Error adding medicine", { id: toastId });
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-2xl font-bold mb-4 text-center">💊 Add Medicine</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input name="name" placeholder="Medicine Name" onChange={handleChange} required className="w-full border p-2 rounded" />
        <select name="type" onChange={handleChange} required className="w-full border p-2 rounded">
          <option value="">--Select Type--</option>
          <option>Tablet</option>
          <option>Syrup</option>
          <option>Injection</option>
          <option>Capsule</option>
        </select>
        <select name="purchased_from" onChange={handleChange} required className="w-full border p-2 rounded">
          <option value="">--Select Company--</option>
          <option>Cipla</option>
          <option>Sun Pharma</option>
          <option>Dr Reddy</option>
        </select>
        <input name="batch_no" placeholder="Batch No" onChange={handleChange} required className="w-full border p-2 rounded" />
        <input type="number" name="quantity" placeholder="Quantity" onChange={handleChange} required className="w-full border p-2 rounded" />
        <input name="unit" placeholder="Unit (e.g., Strip, Bottle)" onChange={handleChange} className="w-full border p-2 rounded" />
        <input type="date" name="mfg_date" onChange={handleChange} className="w-full border p-2 rounded" />
        <input type="date" name="expiry_date" onChange={handleChange} required className="w-full border p-2 rounded" />
        <input name="hsn_code" placeholder="HSN Code" onChange={handleChange} required className="w-full border p-2 rounded" />
        <input type="number" step="0.01" name="cost_price" placeholder="Cost Price" onChange={handleChange} required className="w-full border p-2 rounded" />
        <input type="number" step="0.01" name="mrp" placeholder="MRP" onChange={handleChange} className="w-full border p-2 rounded" />
        <input type="number" step="0.01" name="sell_price" placeholder="Sell Price" onChange={handleChange} className="w-full border p-2 rounded" />
        <input type="number" step="0.01" name="discount" placeholder="Discount %" onChange={handleChange} className="w-full border p-2 rounded" />
        <select name="gst" onChange={handleChange} required className="w-full border p-2 rounded">
          <option value="">--Select GST--</option>
          <option value="5">5%</option>
          <option value="12">12%</option>
          <option value="18">18%</option>
        </select>
        <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
          Add Medicine
        </button>
      </form>
    </div>
  );
};

export default AddMedicine;