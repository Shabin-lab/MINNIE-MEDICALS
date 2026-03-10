import { useQuery, gql } from "@apollo/client";
import { useNavigate } from "react-router-dom";

const GET_PATIENTS = gql`
  query {
    patients(order_by: { created_at: desc }) {
      id
      name
      age
      gender
      contact
      address
    }
  }
`;

export default function ViewPatient() {
  const navigate = useNavigate();
  const { loading, error, data } = useQuery(GET_PATIENTS);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error loading patients</p>;

  return (
    <div className="bg-white p-6 rounded shadow">
      <div className="flex justify-between mb-4">
        <h2 className="text-2xl font-bold">👨‍⚕️ Patient List</h2>
        <button
          onClick={() => navigate("/create-bill")}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          ➕ Create Bill
        </button>
      </div>

      <table className="w-full border">
        <thead className="bg-gray-200">
          <tr>
            <th className="border p-2">Name</th>
            <th className="border p-2">Age</th>
            <th className="border p-2">Gender</th>
            <th className="border p-2">Contact</th>
            <th className="border p-2">Address</th>
          </tr>
        </thead>
        <tbody>
          {data.patients.map((patient) => (
            <tr key={patient.id}>
              <td className="border p-2">{patient.name}</td>
              <td className="border p-2">{patient.age}</td>
              <td className="border p-2">{patient.gender}</td>
              <td className="border p-2">{patient.contact}</td>
              <td className="border p-2">{patient.address}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}