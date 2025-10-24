import { useState, useEffect } from 'react';
import { Users, DollarSign, Award, TrendingUp } from 'lucide-react';
import { supabase } from '../lib/supabase';

type Stats = {
  totalMembers: number;
  activeMembers: number;
  totalGiving: number;
  totalCertificates: number;
  recentGiving: number;
};

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    totalMembers: 0,
    activeMembers: 0,
    totalGiving: 0,
    totalCertificates: 0,
    recentGiving: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);

    const { data: members } = await supabase
      .from('members')
      .select('membership_status');

    const { data: givingRecords } = await supabase
      .from('giving_records')
      .select('amount, giving_date');

    const { data: certificates } = await supabase
      .from('certificates')
      .select('id');

    const totalMembers = members?.length || 0;
    const activeMembers = members?.filter(m => m.membership_status === 'active').length || 0;
    const totalGiving = givingRecords?.reduce((sum, record) => sum + Number(record.amount), 0) || 0;
    const totalCertificates = certificates?.length || 0;

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentGiving = givingRecords?.filter(
      record => new Date(record.giving_date) >= thirtyDaysAgo
    ).reduce((sum, record) => sum + Number(record.amount), 0) || 0;

    setStats({
      totalMembers,
      activeMembers,
      totalGiving,
      totalCertificates,
      recentGiving,
    });

    setLoading(false);
  };

  if (loading) {
    return <div className="text-center py-8">Loading dashboard...</div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users className="text-blue-600" size={24} />
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-gray-800">{stats.totalMembers}</p>
              <p className="text-sm text-gray-600">Total Members</p>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            <span className="font-semibold text-green-600">{stats.activeMembers}</span> active members
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="text-green-600" size={24} />
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-gray-800">${stats.totalGiving.toFixed(2)}</p>
              <p className="text-sm text-gray-600">Total Giving</p>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            All time contributions
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Award className="text-orange-600" size={24} />
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-gray-800">{stats.totalCertificates}</p>
              <p className="text-sm text-gray-600">Certificates</p>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            Awarded to members
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="text-teal-600" size={24} />
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-gray-800">${stats.recentGiving.toFixed(2)}</p>
              <p className="text-sm text-gray-600">Last 30 Days</p>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            Recent contributions
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Quick Overview</h3>
        <div className="space-y-4">
          <div className="flex justify-between items-center py-3 border-b">
            <span className="text-gray-700">Member Activity Rate</span>
            <span className="font-semibold text-gray-800">
              {stats.totalMembers > 0 ? ((stats.activeMembers / stats.totalMembers) * 100).toFixed(1) : 0}%
            </span>
          </div>
          <div className="flex justify-between items-center py-3 border-b">
            <span className="text-gray-700">Average Certificates per Member</span>
            <span className="font-semibold text-gray-800">
              {stats.activeMembers > 0 ? (stats.totalCertificates / stats.activeMembers).toFixed(2) : 0}
            </span>
          </div>
          <div className="flex justify-between items-center py-3">
            <span className="text-gray-700">Average Giving per Active Member</span>
            <span className="font-semibold text-gray-800">
              ${stats.activeMembers > 0 ? (stats.totalGiving / stats.activeMembers).toFixed(2) : 0}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
