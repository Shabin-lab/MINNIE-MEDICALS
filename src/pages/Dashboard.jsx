import {
  Users,
  Pill,
  DollarSign,
  AlertTriangle,
  PackageX,
  Calendar,
} from "lucide-react";
import { gql, useQuery } from "@apollo/client";

/* ===================== GRAPHQL QUERY ===================== */
const GET_DASHBOARD_DATA = gql`
  query {
    patients_aggregate {
      aggregate {
        count
      }
    }

    medicines_aggregate {
      aggregate {
        count
      }
    }

    bills_aggregate {
      aggregate {
        count
        sum {
          grand_total
        }
      }
    }

    lowStock: medicines_aggregate(where: { quantity: { _lt: 10, _gt: 0 } }) {
      aggregate {
        count
      }
    }

    outOfStock: medicines_aggregate(where: { quantity: { _eq: 0 } }) {
      aggregate {
        count
      }
    }
  }
`;

const Dashboard = () => {
  const { data, loading, error } = useQuery(GET_DASHBOARD_DATA);

  if (loading) return <p>Loading Dashboard...</p>;
  if (error) return <p>Error loading dashboard data</p>;

  const totalPatients =
    data?.patients_aggregate?.aggregate?.count || 0;

  const totalMedicines =
    data?.medicines_aggregate?.aggregate?.count || 0;

  const totalBills =
    data?.bills_aggregate?.aggregate?.count || 0;

  const totalRevenue =
    data?.bills_aggregate?.aggregate?.sum?.grand_total || 0;

  const lowStock =
    data?.lowStock?.aggregate?.count || 0;

  const outOfStock =
    data?.outOfStock?.aggregate?.count || 0;

  const cards = [
    {
      title: "Total Patients",
      value: totalPatients,
      icon: <Users size={28} />,
      bg: "bg-blue-500",
    },
    {
      title: "Total Revenue",
      value: `₹ ${totalRevenue}`,
      icon: <DollarSign size={28} />,
      bg: "bg-green-500",
    },
    {
      title: "Total Bills",
      value: totalBills,
      icon: <Calendar size={28} />,
      bg: "bg-purple-500",
    },
    {
      title: "Total Medicines",
      value: totalMedicines,
      icon: <Pill size={28} />,
      bg: "bg-indigo-500",
    },
    {
      title: "Low Stock",
      value: lowStock,
      icon: <AlertTriangle size={28} />,
      bg: "bg-yellow-500",
    },
    {
      title: "Out Of Stock",
      value: outOfStock,
      icon: <PackageX size={28} />,
      bg: "bg-red-500",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-800">
          Minnie Medical Dashboard
        </h1>
        <p className="text-gray-500 mt-1">
          Real-time overview of clinic operations
        </p>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((card, index) => (
          <div
            key={index}
            className="bg-white rounded-2xl shadow-md p-6 flex items-center justify-between hover:shadow-xl transition duration-300"
          >
            <div>
              <p className="text-gray-500 text-sm">{card.title}</p>
              <h2 className="text-2xl font-bold mt-2 text-gray-800">
                {card.value}
              </h2>
            </div>

            <div className={`p-4 rounded-xl text-white ${card.bg}`}>
              {card.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Alerts Section */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Alerts & Notifications
        </h2>

        <ul className="space-y-3 text-gray-600">
          {lowStock > 0 && (
            <li className="text-yellow-600">
              ⚠ {lowStock} medicines are running low stock.
            </li>
          )}

          {outOfStock > 0 && (
            <li className="text-red-600">
              🚨 {outOfStock} medicines are out of stock.
            </li>
          )}

          {lowStock === 0 && outOfStock === 0 && (
            <li className="text-green-600">
              ✅ All medicines are sufficiently stocked.
            </li>
          )}
        </ul>
      </div>
    </div>
  );
};

export default Dashboard;