import { Package, Plus, Search, AlertTriangle, TrendingDown, Edit, Trash2, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Medicine {
  id: number;
  name: string;
  category: string;
  manufacturer: string | null;
  batch_number: string | null;
  expiry_date: string | null;
  quantity: number;
  unit: string;
  reorder_level: number;
  price_per_unit: number | null;
  last_restocked: string | null;
}

export default function InventoryManagement() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showRestockModal, setShowRestockModal] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);
  const [restockQuantity, setRestockQuantity] = useState(0);

  const [newMedicine, setNewMedicine] = useState({
    hospital_id: 1,
    name: '',
    category: 'Antibiotic',
    manufacturer: '',
    batch_number: '',
    expiry_date: '',
    quantity: 0,
    unit: 'tablets',
    reorder_level: 50,
    price_per_unit: 0
  });

  useEffect(() => {
    fetchMedicines();
  }, []);

  const fetchMedicines = async () => {
    try {
      const response = await fetch('http://localhost:8000/hospitals/1/medicines/');
      const data = await response.json();
      setMedicines(data);
    } catch (err) {
      console.error('Failed to fetch medicines:', err);
    } finally {
      setLoading(false);
    }
  };

  const addMedicine = async () => {
    try {
      const response = await fetch('http://localhost:8000/medicines/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMedicine)
      });
      if (response.ok) {
        fetchMedicines();
        setShowAddModal(false);
        setNewMedicine({
          hospital_id: 1,
          name: '',
          category: 'Antibiotic',
          manufacturer: '',
          batch_number: '',
          expiry_date: '',
          quantity: 0,
          unit: 'tablets',
          reorder_level: 50,
          price_per_unit: 0
        });
      }
    } catch (err) {
      console.error('Failed to add medicine:', err);
    }
  };

  const restockMedicine = async () => {
    if (!selectedMedicine) return;
    try {
      const response = await fetch(`http://localhost:8000/medicines/${selectedMedicine.id}?quantity=${selectedMedicine.quantity + restockQuantity}`, {
        method: 'PUT'
      });
      if (response.ok) {
        fetchMedicines();
        setShowRestockModal(false);
        setSelectedMedicine(null);
        setRestockQuantity(0);
      }
    } catch (err) {
      console.error('Failed to restock medicine:', err);
    }
  };

  const filteredMedicines = medicines.filter(med => {
    const matchesSearch = med.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         med.manufacturer?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || med.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const lowStockMedicines = medicines.filter(med => med.quantity < med.reorder_level);
  const categories = ['Antibiotic', 'Painkiller', 'Vaccine', 'Antiseptic', 'Cardiac', 'Respiratory', 'Other'];

  if (loading) {
    return (
      <div className="min-h-screen bg-white p-8 flex items-center justify-center">
        <p className="font-helvetica text-neutral-black">Loading inventory...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="font-playfair text-neutral-black mb-2">Medicine Inventory</h1>
            <p className="font-helvetica text-neutral-black opacity-70">Manage hospital medicine stock and supplies</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-bright-blue text-white rounded-lg font-coolvetica flex items-center gap-2 hover:bg-bright-blue/90 transition"
          >
            <Plus className="w-5 h-5" />
            Add Medicine
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <h3 className="font-coolvetica text-neutral-black mb-1">Total Medicines</h3>
            <p className="font-coolvetica text-bright-blue text-2xl">{medicines.length}</p>
          </div>
          <div className="bg-soft-gray rounded-xl p-6 border border-neon-orange shadow-sm">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="w-5 h-5 text-neon-orange" />
              <h3 className="font-coolvetica text-neutral-black">Low Stock</h3>
            </div>
            <p className="font-coolvetica text-neon-orange text-2xl">{lowStockMedicines.length}</p>
          </div>
          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <h3 className="font-coolvetica text-neutral-black mb-1">Categories</h3>
            <p className="font-coolvetica text-aqua-blue text-2xl">{new Set(medicines.map(m => m.category)).size}</p>
          </div>
          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <h3 className="font-coolvetica text-neutral-black mb-1">Total Value</h3>
            <p className="font-coolvetica text-bright-blue text-2xl">
              ₹{medicines.reduce((sum, m) => sum + (m.quantity * (m.price_per_unit || 0)), 0).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Low Stock Alert */}
        {lowStockMedicines.length > 0 && (
          <div className="bg-neon-orange/10 border-l-4 border-neon-orange rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-neon-orange mt-0.5" />
              <div className="flex-1">
                <h3 className="font-coolvetica text-neutral-black mb-1">Low Stock Alert</h3>
                <p className="font-helvetica text-neutral-black opacity-70 text-sm mb-2">
                  {lowStockMedicines.length} medicine(s) below reorder level
                </p>
                <div className="flex flex-wrap gap-2">
                  {lowStockMedicines.slice(0, 5).map(med => (
                    <span key={med.id} className="px-3 py-1 bg-neon-orange text-white rounded-full font-helvetica text-sm">
                      {med.name} ({med.quantity} {med.unit})
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Search and Filters */}
        <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-black opacity-50" />
              <input
                type="text"
                placeholder="Search by name or manufacturer..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-titanium rounded-lg font-helvetica focus:outline-none focus:border-bright-blue"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-4 py-2 border border-titanium rounded-lg font-helvetica focus:outline-none focus:border-bright-blue"
            >
              <option value="all">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Medicines Table */}
        <div className="bg-soft-gray rounded-xl border border-titanium shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white border-b border-titanium">
                <tr>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Medicine</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Category</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Quantity</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Status</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Expiry</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Price/Unit</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMedicines.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center font-helvetica text-neutral-black opacity-70">
                      No medicines found
                    </td>
                  </tr>
                ) : (
                  filteredMedicines.map(med => {
                    const isLowStock = med.quantity < med.reorder_level;
                    const daysToExpiry = med.expiry_date ? Math.floor((new Date(med.expiry_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) : null;
                    const isExpiringSoon = daysToExpiry !== null && daysToExpiry < 30;

                    return (
                      <tr key={med.id} className="border-b border-titanium hover:bg-white/50 transition">
                        <td className="px-6 py-4">
                          <div className="font-helvetica text-neutral-black">{med.name}</div>
                          <div className="text-sm opacity-70">{med.manufacturer}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 bg-bright-blue/10 text-bright-blue rounded-full font-helvetica text-sm">
                            {med.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-helvetica text-neutral-black">
                          {med.quantity} {med.unit}
                        </td>
                        <td className="px-6 py-4">
                          {isLowStock ? (
                            <div className="flex items-center gap-2 text-neon-orange">
                              <TrendingDown className="w-4 h-4" />
                              <span className="font-helvetica text-sm">Low Stock</span>
                            </div>
                          ) : (
                            <span className="font-helvetica text-green-600 text-sm">In Stock</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          {med.expiry_date ? (
                            <div className={isExpiringSoon ? 'text-neon-orange' : ''}>
                              <div className="font-helvetica text-sm">
                                {new Date(med.expiry_date).toLocaleDateString()}
                              </div>
                              {isExpiringSoon && (
                                <div className="text-xs">Expires in {daysToExpiry} days</div>
                              )}
                            </div>
                          ) : (
                            <span className="font-helvetica text-neutral-black opacity-50">N/A</span>
                          )}
                        </td>
                        <td className="px-6 py-4 font-helvetica text-neutral-black">
                          ₹{med.price_per_unit || 0}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setSelectedMedicine(med);
                                setShowRestockModal(true);
                              }}
                              className="p-2 hover:bg-bright-blue/10 rounded-lg transition"
                              title="Restock"
                            >
                              <RefreshCw className="w-4 h-4 text-bright-blue" />
                            </button>
                            <button
                              className="p-2 hover:bg-aqua-blue/10 rounded-lg transition"
                              title="Edit"
                            >
                              <Edit className="w-4 h-4 text-aqua-blue" />
                            </button>
                            <button
                              className="p-2 hover:bg-neon-orange/10 rounded-lg transition"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4 text-neon-orange" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add Medicine Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-playfair text-neutral-black text-2xl">Add Medicine</h2>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="text-neutral-black opacity-70 hover:opacity-100"
                >
                  ✕
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block font-coolvetica text-neutral-black mb-2">Medicine Name</label>
                  <input
                    type="text"
                    value={newMedicine.name}
                    onChange={(e) => setNewMedicine({ ...newMedicine, name: e.target.value })}
                    className="w-full px-4 py-2 border border-titanium rounded-lg font-helvetica focus:outline-none focus:border-bright-blue"
                  />
                </div>
                <div>
                  <label className="block font-coolvetica text-neutral-black mb-2">Category</label>
                  <select
                    value={newMedicine.category}
                    onChange={(e) => setNewMedicine({ ...newMedicine, category: e.target.value })}
                    className="w-full px-4 py-2 border border-titanium rounded-lg font-helvetica focus:outline-none focus:border-bright-blue"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-coolvetica text-neutral-black mb-2">Manufacturer</label>
                  <input
                    type="text"
                    value={newMedicine.manufacturer}
                    onChange={(e) => setNewMedicine({ ...newMedicine, manufacturer: e.target.value })}
                    className="w-full px-4 py-2 border border-titanium rounded-lg font-helvetica focus:outline-none focus:border-bright-blue"
                  />
                </div>
                <div>
                  <label className="block font-coolvetica text-neutral-black mb-2">Batch Number</label>
                  <input
                    type="text"
                    value={newMedicine.batch_number}
                    onChange={(e) => setNewMedicine({ ...newMedicine, batch_number: e.target.value })}
                    className="w-full px-4 py-2 border border-titanium rounded-lg font-helvetica focus:outline-none focus:border-bright-blue"
                  />
                </div>
                <div>
                  <label className="block font-coolvetica text-neutral-black mb-2">Expiry Date</label>
                  <input
                    type="date"
                    value={newMedicine.expiry_date}
                    onChange={(e) => setNewMedicine({ ...newMedicine, expiry_date: e.target.value })}
                    className="w-full px-4 py-2 border border-titanium rounded-lg font-helvetica focus:outline-none focus:border-bright-blue"
                  />
                </div>
                <div>
                  <label className="block font-coolvetica text-neutral-black mb-2">Quantity</label>
                  <input
                    type="number"
                    value={newMedicine.quantity}
                    onChange={(e) => setNewMedicine({ ...newMedicine, quantity: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border border-titanium rounded-lg font-helvetica focus:outline-none focus:border-bright-blue"
                  />
                </div>
                <div>
                  <label className="block font-coolvetica text-neutral-black mb-2">Unit</label>
                  <select
                    value={newMedicine.unit}
                    onChange={(e) => setNewMedicine({ ...newMedicine, unit: e.target.value })}
                    className="w-full px-4 py-2 border border-titanium rounded-lg font-helvetica focus:outline-none focus:border-bright-blue"
                  >
                    <option value="tablets">Tablets</option>
                    <option value="capsules">Capsules</option>
                    <option value="ml">Milliliters (ml)</option>
                    <option value="mg">Milligrams (mg)</option>
                    <option value="units">Units</option>
                    <option value="vials">Vials</option>
                  </select>
                </div>
                <div>
                  <label className="block font-coolvetica text-neutral-black mb-2">Reorder Level</label>
                  <input
                    type="number"
                    value={newMedicine.reorder_level}
                    onChange={(e) => setNewMedicine({ ...newMedicine, reorder_level: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border border-titanium rounded-lg font-helvetica focus:outline-none focus:border-bright-blue"
                  />
                </div>
                <div>
                  <label className="block font-coolvetica text-neutral-black mb-2">Price per Unit (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={newMedicine.price_per_unit}
                    onChange={(e) => setNewMedicine({ ...newMedicine, price_per_unit: parseFloat(e.target.value) })}
                    className="w-full px-4 py-2 border border-titanium rounded-lg font-helvetica focus:outline-none focus:border-bright-blue"
                  />
                </div>
              </div>
              <button
                onClick={addMedicine}
                className="w-full mt-6 px-4 py-2 bg-bright-blue text-white rounded-lg font-coolvetica hover:bg-bright-blue/90 transition"
              >
                Add Medicine
              </button>
            </div>
          </div>
        )}

        {/* Restock Modal */}
        {showRestockModal && selectedMedicine && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl p-6 max-w-md w-full">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-playfair text-neutral-black text-2xl">Restock Medicine</h2>
                <button
                  onClick={() => {
                    setShowRestockModal(false);
                    setSelectedMedicine(null);
                    setRestockQuantity(0);
                  }}
                  className="text-neutral-black opacity-70 hover:opacity-100"
                >
                  ✕
                </button>
              </div>
              <div className="mb-6">
                <p className="font-helvetica text-neutral-black mb-2">
                  <span className="font-coolvetica">Medicine:</span> {selectedMedicine.name}
                </p>
                <p className="font-helvetica text-neutral-black mb-2">
                  <span className="font-coolvetica">Current Stock:</span> {selectedMedicine.quantity} {selectedMedicine.unit}
                </p>
                <p className="font-helvetica text-neutral-black mb-4">
                  <span className="font-coolvetica">Reorder Level:</span> {selectedMedicine.reorder_level} {selectedMedicine.unit}
                </p>
                <label className="block font-coolvetica text-neutral-black mb-2">Add Quantity</label>
                <input
                  type="number"
                  value={restockQuantity}
                  onChange={(e) => setRestockQuantity(parseInt(e.target.value))}
                  className="w-full px-4 py-2 border border-titanium rounded-lg font-helvetica focus:outline-none focus:border-bright-blue"
                  placeholder="Enter quantity to add"
                />
                <p className="font-helvetica text-neutral-black opacity-70 mt-2 text-sm">
                  New total: {selectedMedicine.quantity + restockQuantity} {selectedMedicine.unit}
                </p>
              </div>
              <button
                onClick={restockMedicine}
                className="w-full px-4 py-2 bg-bright-blue text-white rounded-lg font-coolvetica hover:bg-bright-blue/90 transition"
              >
                Confirm Restock
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
