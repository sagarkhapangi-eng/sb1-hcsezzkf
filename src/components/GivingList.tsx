import { useState, useEffect } from 'react';
import { DollarSign, Calendar, Edit, Trash2, Plus } from 'lucide-react';
import { supabase, type GivingRecord, type Member } from '../lib/supabase';
import GivingForm from './GivingForm';

export default function GivingList() {
  const [givingRecords, setGivingRecords] = useState<(GivingRecord & { member?: Member })[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState<GivingRecord | null>(null);

  useEffect(() => {
    fetchGivingRecords();
  }, []);

  const fetchGivingRecords = async () => {
    setLoading(true);
    const { data: givingData, error } = await supabase
      .from('giving_records')
      .select('*')
      .order('giving_date', { ascending: false });

    if (error) {
      console.error('Error fetching giving records:', error);
      setLoading(false);
      return;
    }

    const memberIds = [...new Set(givingData?.map(g => g.member_id))];
    const { data: membersData } = await supabase
      .from('members')
      .select('*')
      .in('id', memberIds);

    const membersMap = new Map(membersData?.map(m => [m.id, m]));
    const recordsWithMembers = givingData?.map(record => ({
      ...record,
      member: membersMap.get(record.member_id),
    }));

    setGivingRecords(recordsWithMembers || []);
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this giving record?')) {
      return;
    }

    const { error } = await supabase
      .from('giving_records')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting giving record:', error);
      alert('Failed to delete record');
    } else {
      fetchGivingRecords();
    }
  };

  const handleEdit = (record: GivingRecord) => {
    setEditingRecord(record);
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingRecord(null);
    fetchGivingRecords();
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'tithe': return 'bg-green-100 text-green-800';
      case 'offering': return 'bg-blue-100 text-blue-800';
      case 'pledge': return 'bg-purple-100 text-purple-800';
      case 'special': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading giving records...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Giving Records</h2>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus size={20} />
          Add Giving Record
        </button>
      </div>

      {showForm && (
        <GivingForm
          record={editingRecord}
          onClose={handleFormClose}
        />
      )}

      <div className="grid gap-4">
        {givingRecords.map((record) => (
          <div key={record.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <DollarSign className="text-green-600" size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-800">
                      {record.currency} {record.amount.toFixed(2)}
                    </h3>
                    <p className="text-gray-600">
                      {record.member ? `${record.member.first_name} ${record.member.last_name}` : 'Unknown Member'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getTypeColor(record.giving_type)}`}>
                      {record.giving_type}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Calendar size={16} />
                    <span className="text-sm">{new Date(record.giving_date).toLocaleDateString()}</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">Payment:</span> {record.payment_method}
                  </div>
                  {record.reference_number && (
                    <div className="text-sm text-gray-600 md:col-span-3">
                      <span className="font-medium">Reference:</span> {record.reference_number}
                    </div>
                  )}
                  {record.notes && (
                    <div className="text-sm text-gray-600 md:col-span-3">
                      <span className="font-medium">Notes:</span> {record.notes}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(record)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Edit record"
                >
                  <Edit size={20} />
                </button>
                <button
                  onClick={() => handleDelete(record.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete record"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          </div>
        ))}

        {givingRecords.length === 0 && (
          <div className="text-center py-12 bg-white rounded-lg shadow-md">
            <DollarSign className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-600">No giving records yet. Add your first record to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
}
