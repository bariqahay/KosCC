import React, { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import Alert from '../../components/Alert';
import { paymentsAPI, tenantsAPI } from '../../services/api';
import { getUser } from '../../utils/auth';

export default function TenantPayments() {
  const user = getUser();
  const [payments, setPayments] = useState([]);
  const [tenant, setTenant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [proofImage, setProofImage] = useState(null);
  const [uploadingId, setUploadingId] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const tenantRes = await tenantsAPI.getByUser(user.id);
      setTenant(tenantRes.data.data);

      if (tenantRes.data.data) {
        const paymentsRes = await paymentsAPI.getByTenant(tenantRes.data.data.id);
        setPayments(paymentsRes.data.data);
      }
    } catch (err) {
      setError('Gagal memuat data pembayaran');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadProof = async (paymentId) => {
    if (!proofImage) {
      setError('Pilih file gambar terlebih dahulu');
      return;
    }

    setUploadingId(paymentId);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        await paymentsAPI.submitProof(paymentId, {
          proof_image_url: reader.result
        });
        setSuccess('Bukti pembayaran berhasil diunggah');
        setProofImage(null);
        loadData();
      };
      reader.readAsDataURL(proofImage);
    } catch (err) {
      setError('Gagal mengunggah bukti pembayaran');
    } finally {
      setUploadingId(null);
    }
  };

  const statusColors = {
    pending: 'bg-warning/20 text-warning',
    paid: 'bg-success/20 text-success',
    overdue: 'bg-danger/20 text-danger'
  };

  const statusLabels = {
    pending: 'Tertunda',
    paid: 'Lunas',
    overdue: 'Jatuh Tempo'
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <div className="flex-1 bg-gray-50 p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Pembayaran</h1>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}
        {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : tenant ? (
          <div className="space-y-6">
            {/* Summary */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Ringkasan Pembayaran</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Total Pembayaran</p>
                  <p className="text-2xl font-bold text-primary">
                    Rp {payments.reduce((sum, p) => sum + p.amount, 0).toLocaleString('id-ID')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Yang Sudah Dibayar</p>
                  <p className="text-2xl font-bold text-success">
                    {payments.filter(p => p.status === 'paid').length} pembayaran
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Tertunda/Jatuh Tempo</p>
                  <p className="text-2xl font-bold text-danger">
                    {payments.filter(p => p.status !== 'paid').length} pembayaran
                  </p>
                </div>
              </div>
            </div>

            {/* Payment List */}
            <div className="space-y-4">
              {payments.map(payment => (
                <div key={payment.id} className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Pembayaran</p>
                      <p className="text-lg font-bold text-gray-800">
                        Rp {payment.amount.toLocaleString('id-ID')}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[payment.status]}`}>
                      {statusLabels[payment.status]}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4 text-sm text-gray-600">
                    <div>
                      <p className="font-semibold">Jatuh Tempo</p>
                      <p>{new Date(payment.due_date).toLocaleDateString('id-ID')}</p>
                    </div>
                    {payment.payment_date && (
                      <div>
                        <p className="font-semibold">Tanggal Pembayaran</p>
                        <p>{new Date(payment.payment_date).toLocaleDateString('id-ID')}</p>
                      </div>
                    )}
                  </div>

                  {payment.status !== 'paid' && (
                    <div className="border-t pt-4">
                      <p className="text-sm font-semibold text-gray-700 mb-3">Unggah Bukti Pembayaran</p>
                      <div className="flex gap-3">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setProofImage(e.target.files[0])}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        />
                        <button
                          onClick={() => handleUploadProof(payment.id)}
                          disabled={!proofImage || uploadingId === payment.id}
                          className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-blue-600 transition disabled:opacity-50"
                        >
                          {uploadingId === payment.id ? 'Uploading...' : 'Upload'}
                        </button>
                      </div>
                    </div>
                  )}

                  {payment.proof_image_url && (
                    <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                      <p className="text-xs text-gray-600">✓ Bukti pembayaran sudah diunggah</p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {payments.length === 0 && (
              <div className="bg-white rounded-lg shadow-md p-12 text-center text-gray-500">
                <p>Tidak ada riwayat pembayaran</p>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-12 text-center text-gray-500">
            <p>Data penghuni tidak ditemukan</p>
          </div>
        )}
      </div>
    </div>
  );
}
