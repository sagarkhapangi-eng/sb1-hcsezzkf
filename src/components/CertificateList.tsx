import { useState, useEffect } from 'react';
import { Award, Calendar, Edit, Trash2, Plus } from 'lucide-react';
import { supabase, type Certificate, type Member } from '../lib/supabase';
import CertificateForm from './CertificateForm';

export default function CertificateList() {
  const [certificates, setCertificates] = useState<(Certificate & { member?: Member })[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCertificate, setEditingCertificate] = useState<Certificate | null>(null);

  useEffect(() => {
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    setLoading(true);
    const { data: certificatesData, error } = await supabase
      .from('certificates')
      .select('*')
      .order('issue_date', { ascending: false });

    if (error) {
      console.error('Error fetching certificates:', error);
      setLoading(false);
      return;
    }

    const memberIds = [...new Set(certificatesData?.map(c => c.member_id))];
    const { data: membersData } = await supabase
      .from('members')
      .select('*')
      .in('id', memberIds);

    const membersMap = new Map(membersData?.map(m => [m.id, m]));
    const certificatesWithMembers = certificatesData?.map(cert => ({
      ...cert,
      member: membersMap.get(cert.member_id),
    }));

    setCertificates(certificatesWithMembers || []);
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this certificate?')) {
      return;
    }

    const { error } = await supabase
      .from('certificates')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting certificate:', error);
      alert('Failed to delete certificate');
    } else {
      fetchCertificates();
    }
  };

  const handleEdit = (certificate: Certificate) => {
    setEditingCertificate(certificate);
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingCertificate(null);
    fetchCertificates();
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'baptism': return 'bg-blue-100 text-blue-800';
      case 'membership': return 'bg-green-100 text-green-800';
      case 'training': return 'bg-purple-100 text-purple-800';
      case 'ordination': return 'bg-orange-100 text-orange-800';
      case 'volunteer': return 'bg-teal-100 text-teal-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const isExpired = (expiryDate: string | null) => {
    if (!expiryDate) return false;
    return new Date(expiryDate) < new Date();
  };

  if (loading) {
    return <div className="text-center py-8">Loading certificates...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Certificates</h2>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors"
        >
          <Plus size={20} />
          Add Certificate
        </button>
      </div>

      {showForm && (
        <CertificateForm
          certificate={editingCertificate}
          onClose={handleFormClose}
        />
      )}

      <div className="grid gap-4">
        {certificates.map((certificate) => (
          <div key={certificate.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                    <Award className="text-orange-600" size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-800">
                      {certificate.certificate_name}
                    </h3>
                    <p className="text-gray-600">
                      {certificate.member ? `${certificate.member.first_name} ${certificate.member.last_name}` : 'Unknown Member'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getTypeColor(certificate.certificate_type)}`}>
                      {certificate.certificate_type}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Calendar size={16} />
                    <span className="text-sm">Issued: {new Date(certificate.issue_date).toLocaleDateString()}</span>
                  </div>
                  {certificate.expiry_date && (
                    <div className="flex items-center gap-2">
                      <span className={`text-sm ${isExpired(certificate.expiry_date) ? 'text-red-600 font-semibold' : 'text-gray-600'}`}>
                        Expires: {new Date(certificate.expiry_date).toLocaleDateString()}
                        {isExpired(certificate.expiry_date) && ' (Expired)'}
                      </span>
                    </div>
                  )}
                  {certificate.issued_by && (
                    <div className="text-sm text-gray-600">
                      <span className="font-medium">Issued by:</span> {certificate.issued_by}
                    </div>
                  )}
                  {certificate.certificate_number && (
                    <div className="text-sm text-gray-600 md:col-span-2">
                      <span className="font-medium">Certificate #:</span> {certificate.certificate_number}
                    </div>
                  )}
                  {certificate.notes && (
                    <div className="text-sm text-gray-600 md:col-span-2">
                      <span className="font-medium">Notes:</span> {certificate.notes}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(certificate)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Edit certificate"
                >
                  <Edit size={20} />
                </button>
                <button
                  onClick={() => handleDelete(certificate.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete certificate"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          </div>
        ))}

        {certificates.length === 0 && (
          <div className="text-center py-12 bg-white rounded-lg shadow-md">
            <Award className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-600">No certificates yet. Add your first certificate to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
}
