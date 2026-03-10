import { useState } from "react";
import { useQuery, useMutation, gql } from "@apollo/client";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

/* ===================== GET MEDICINES ===================== */
const GET_MEDICINES = gql`
  query {
    medicines {
      id
      name
      quantity
      sell_price
      gst
    }
  }
`;

/* ===================== MUTATIONS ===================== */
const INSERT_PATIENT = gql`
  mutation InsertPatient(
    $name: String!
    $age: Int!
    $gender: String!
    $contact: String!
    $address: String
  ) {
    insert_patients_one(
      object: {
        name: $name
        age: $age
        gender: $gender
        contact: $contact
        address: $address
      }
    ) {
      id
    }
  }
`;

const CREATE_BILL = gql`
  mutation CreateBill(
    $bill_no: String!
    $patient_id: uuid!
    $subtotal: numeric!
    $gst_total: numeric!
    $grand_total: numeric!
    $items: [bill_items_insert_input!]!
  ) {
    insert_bills_one(
      object: {
        bill_no: $bill_no
        patient_id: $patient_id
        subtotal: $subtotal
        gst_total: $gst_total
        grand_total: $grand_total
        bill_items: { data: $items }
      }
    ) {
      id
    }
  }
`;

const UPDATE_STOCK = gql`
  mutation UpdateStock($id: uuid!, $qty: Int!) {
    update_medicines_by_pk(
      pk_columns: { id: $id }
      _inc: { quantity: $qty }
    ) {
      id
    }
  }
`;

export default function CreateBill() {
  const navigate = useNavigate();
  const { data: medicineData } = useQuery(GET_MEDICINES);

  const [insertPatient] = useMutation(INSERT_PATIENT);
  const [createBill] = useMutation(CREATE_BILL);
  const [updateStock] = useMutation(UPDATE_STOCK);

  const [patient, setPatient] = useState({
    name: "",
    age: "",
    gender: "",
    contact: "",
    address: "",
  });

  const [items, setItems] = useState([]);

  const addItem = () => {
    setItems([...items, { medicine_id: "", quantity: 1, price: 0, gst: 0 }]);
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = field === "quantity" ? Number(value) : value;

    if (field === "medicine_id") {
      const med = medicineData.medicines.find((m) => m.id === value);
      if (med) {
        newItems[index].price = Number(med.sell_price);
        newItems[index].gst = Number(med.gst);
      }
    }

    setItems(newItems);
  };

  const calculateTotals = () => {
    let subtotal = 0;
    let gst_total = 0;

    items.forEach((item) => {
      const total = item.price * item.quantity;
      const gstAmount = (total * item.gst) / 100;
      subtotal += total;
      gst_total += gstAmount;
    });

    return {
      subtotal,
      gst_total,
      grand_total: subtotal + gst_total,
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!patient.name || !patient.contact) {
      toast.error("❌ Fill patient details");
      return;
    }
    if (items.length === 0) {
      toast.error("❌ Add medicines");
      return;
    }

    const totals = calculateTotals();
    const toastId = toast.loading("Creating bill...");

    try {
      // 1️⃣ Insert Patient
      const patientRes = await insertPatient({
        variables: {
          name: patient.name,
          age: Number(patient.age),
          gender: patient.gender,
          contact: patient.contact,
          address: patient.address,
        },
      });

      const patientId = patientRes.data.insert_patients_one.id;

      // Generate Bill Number
      const billNo = "BILL-" + Date.now();

      // 2️⃣ Prepare Items
      const formattedItems = items.map((item) => ({
        medicine_id: item.medicine_id,
        quantity: Number(item.quantity),
        price: Number(item.price),
        gst: Number(item.gst),
        total:
          item.price * item.quantity +
          (item.price * item.quantity * item.gst) / 100,
      }));

      // 3️⃣ Create Bill
      await createBill({
        variables: {
          bill_no: billNo,
          patient_id: patientId,
          subtotal: totals.subtotal.toFixed(2),
          gst_total: totals.gst_total.toFixed(2),
          grand_total: totals.grand_total.toFixed(2),
          items: formattedItems,
        },
      });

      // 4️⃣ Reduce Stock
      for (let item of items) {
        await updateStock({
          variables: {
            id: item.medicine_id,
            qty: -Number(item.quantity),
          },
        });
      }

      toast.success("💾 Bill Created Successfully!", { id: toastId });
      navigate("/bill-history");
    } catch (err) {
      console.error(err);
      toast.error("❌ Error creating bill", { id: toastId });
    }
  };

  const totals = calculateTotals();

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="bg-white p-6 rounded shadow-lg max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold mb-4">🧾 Create Bill</h2>

        <form onSubmit={handleSubmit}>
          {/* Patient Details */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <input
              className="border p-2"
              placeholder="Name"
              onChange={(e) => setPatient({ ...patient, name: e.target.value })}
              required
            />
            <input
              className="border p-2"
              type="number"
              placeholder="Age"
              onChange={(e) => setPatient({ ...patient, age: e.target.value })}
              required
            />
            <select
              className="border p-2"
              onChange={(e) => setPatient({ ...patient, gender: e.target.value })}
              required
            >
              <option value="">Gender</option>
              <option>Male</option>
              <option>Female</option>
            </select>
            <input
              className="border p-2"
              placeholder="Contact"
              onChange={(e) => setPatient({ ...patient, contact: e.target.value })}
              required
            />
            <input
              className="border p-2 col-span-2"
              placeholder="Address"
              onChange={(e) => setPatient({ ...patient, address: e.target.value })}
            />
          </div>

          <button
            type="button"
            onClick={addItem}
            className="bg-blue-500 text-white px-4 py-2 rounded mb-4"
          >
            ➕ Add Medicine
          </button>

          {items.map((item, index) => (
            <div key={index} className="grid grid-cols-4 gap-4 mb-4">
              <select
                className="border p-2"
                value={item.medicine_id}
                onChange={(e) => handleItemChange(index, "medicine_id", e.target.value)}
              >
                <option value="">Select Medicine</option>
                {medicineData?.medicines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} (Stock: {m.quantity})
                  </option>
                ))}
              </select>

              <input
                type="number"
                className="border p-2"
                value={item.quantity}
                onChange={(e) => handleItemChange(index, "quantity", e.target.value)}
              />

              <input type="text" className="border p-2" value={item.price} readOnly />
              <input type="text" className="border p-2" value={item.gst} readOnly />
            </div>
          ))}

          <div className="text-right mt-6">
            <p>Subtotal: ₹ {totals.subtotal.toFixed(2)}</p>
            <p>GST: ₹ {totals.gst_total.toFixed(2)}</p>
            <p className="font-bold text-lg">Grand Total: ₹ {totals.grand_total.toFixed(2)}</p>
          </div>

          <button
            type="submit"
            className="bg-green-500 text-white px-6 py-2 rounded mt-4"
          >
            💾 Save Bill
          </button>
        </form>
      </div>
    </div>
  );
}