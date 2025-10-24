import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { supabase, type Certificate, type Member } from '../lib/supabase';

type CertificateFormProps = {
  certificate: Certificate | null;
  onClose: () => void;
};

export default function CertificateForm({ certificate, onClose }: CertificateFormProps) {
  const [members, setMembers] = useState<Member[]>([]);
  const [formData, setFormData] = useState({
    member_id: '',
    certificate_name: '',
    certificate_type: 'other' as 'baptism' | 'membership' | 'training' | 'ordination' | 'volunteer' | 'other',
    issue_date: new Date().toISOString().split('T')[0],
    expiry_date: '',
    issued_by: '',
    certificate_number: '',
    notes: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchMembers();
    if (certificate) {
      setFormData({
        member_id: certificate.member_id,
        certificate_name: certificate.certificate_name,
        certificate_type: certificate.certificate_type,
        issue_date: certificate.issue_date,
        expiry_date: certificate.expiry_date || '',
        issued_by: certificate.issued_by || '',
        certificate_number: certificate.certificate_number || '',
        notes: certificate.notes || '',
      });
    }
  }, [certificate]);

  const fetchMembers = async () => {
    const { data } = await supabase
      .from('members')
      .select('*')
      .eq('membership_status', 'active')
      .order('last_name', { ascending: true });

    setMembers(data || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const dataToSave = {
      member_id: formData.member_id,
      certificate_name: formData.certificate_name,
      certificate_type: formData.certificate_type,
      issue_date: formData.issue_date,
      expiry_date: formData.expiry_date || null,
      issued_by: formData.issued_by || null,
      certificate_number: formData.certificate_number || null,
      notes: formData.notes || null,
    };

    if (certificate) {
      const { error } = await supabase
        .from('certificates')
        .update(dataToSave)
        .eq('id', certificate.id);

      if (error) {
        console.error('Error updating certificate:', error);
        alert('Failed to update certificate');
      } else {
        onClose();
      }
    } else {
      const { error } = await supabase
        .from('certificates')
        .insert([dataToSave]);

      if (error) {
        console.error('Error creating certificate:', error);
        alert('Failed to create certificate');
      } else {
        onClose();
      }
    }

    setSaving(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
          <h3 className="text-xl font-bold text-gray-800">
            {certificate ? 'Edit Certificate' : 'Add New Certificate'}
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Member *
              </label>
              <select
                name="member_id"
                value={formData.member_id}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="">Select a member</option>
                {members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.first_name} {member.last_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Certificate Name *
              </label>
              <input
                type="text"
                name="certificate_name"
                value={formData.certificate_name}
                onChange={handleChange}
                required
                placeholder="e.g., Baptism Certificate, Youth Leader Training"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Certificate Type *
              </label>
              <select
                name="certificate_type"
                value={formData.certificate_type}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="baptism">Baptism</option>
                <option value="membership">Membership</option>
                <option value="training">Training</option>
                <option value="ordination">Ordination</option>
                <option value="volunteer">Volunteer</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Certificate Number
              </label>
              <input
                type="text"
                name="certificate_number"
                value={formData.certificate_number}
                onChange={handleChange}
                placeholder="e.g., CERT-2024-001"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Issue Date *
              </label>
              <input
                type="date"
                name="issue_date"
                value={formData.issue_date}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Expiry Date
              </label>
              <input
                type="date"
                name="expiry_date"
                value={formData.expiry_date}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Issued By
              </label>
              <input
                type="text"
                name="issued_by"
                value={formData.issued_by}
                onChange={handleChange}
                placeholder="e.g., Pastor John Smith"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes
              </label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors disabled:bg-gray-400"
            >
              {saving ? 'Saving...' : (certificate ? 'Update Certificate' : 'Add Certificate')}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
