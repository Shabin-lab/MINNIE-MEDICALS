import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@apollo/client";
import {gql} from "@apollo/client"
const INSERT_PATIENT = gql`
  mutation InsertPatient(
    $name: String!
    $age: Int!
    $gender: String!
    $contact: String!
    $address: String
    $medicine: String!
    $quantity: Int!
  ) {
    insert_patients_one(
      object: {
        name: $name
        age: $age
        gender: $gender
        contact: $contact
        address: $address
        medicine: $medicine
        quantity: $quantity
      }
    ) {
      id
    }
  }
`;

const AddPatient = () => {
  const navigate = useNavigate();
  const [insertPatient] = useMutation(INSERT_PATIENT);

  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "",
    contact: "",
    address: "",
    medicine: "",
    quantity: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await insertPatient({
        variables: {
          name: formData.name,
          age: parseInt(formData.age),
          gender: formData.gender,
          contact: formData.contact,
          address: formData.address || null,
          medicine: formData.medicine,
          quantity: parseInt(formData.quantity),
        },
      });

      alert("Patient Added Successfully ✅");
      navigate("/view-patients");
    } catch (err) {
      console.error(err);
      alert("Error adding patient");
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-2xl font-bold mb-4 text-center">🏥 Add Patient</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input name="name" placeholder="Patient Name" onChange={handleChange} required className="w-full border p-2 rounded" />
        <input type="number" name="age" placeholder="Age" onChange={handleChange} required className="w-full border p-2 rounded" />

        <select name="gender" onChange={handleChange} required className="w-full border p-2 rounded">
          <option value="">--Select Gender--</option>
          <option>Male</option>
          <option>Female</option>
          <option>Other</option>
        </select>

        <input name="contact" placeholder="Contact" onChange={handleChange} required className="w-full border p-2 rounded" />
        <textarea name="address" placeholder="Address (Optional)" onChange={handleChange} className="w-full border p-2 rounded" />

        <select name="medicine" onChange={handleChange} required className="w-full border p-2 rounded">
          <option value="">--Select Medicine--</option>
          <option>Paracetamol</option>
          <option>Amoxicillin</option>
          <option>Ibuprofen</option>
        </select>

        <input type="number" name="quantity" placeholder="Quantity" onChange={handleChange} required className="w-full border p-2 rounded" />

        <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
          Add Patient
        </button>
      </form>
    </div>
  );
};

export default AddPatient;