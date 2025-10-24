import { useState } from 'react';
import { Church, Users, DollarSign, Award, LayoutDashboard } from 'lucide-react';
import Dashboard from './components/Dashboard';
import MemberList from './components/MemberList';
import GivingList from './components/GivingList';
import CertificateList from './components/CertificateList';

type Tab = 'dashboard' | 'members' | 'giving' | 'certificates';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');

  const tabs = [
    { id: 'dashboard' as Tab, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'members' as Tab, label: 'Members', icon: Users },
    { id: 'giving' as Tab, label: 'Giving', icon: DollarSign },
    { id: 'certificates' as Tab, label: 'Certificates', icon: Award },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <Church className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Church Management System</h1>
              <p className="text-sm text-gray-600">Member, Giving, and Certificate Management</p>
            </div>
          </div>
        </div>
      </header>

      <nav className="bg-white border-b shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-1 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Icon size={18} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'members' && <MemberList />}
        {activeTab === 'giving' && <GivingList />}
        {activeTab === 'certificates' && <CertificateList />}
      </main>
    </div>
  );
}

export default App;
