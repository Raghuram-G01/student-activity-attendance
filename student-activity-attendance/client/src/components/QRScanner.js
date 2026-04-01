import { useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function QRScanner({ onClose, onSuccess }) {
  const scannerRef = useRef(null);

  useEffect(() => {
    const scanner = new Html5QrcodeScanner('qr-reader', { fps: 10, qrbox: 250 }, false);
    scannerRef.current = scanner;

    scanner.render(async (decodedText) => {
      try {
        const { token } = JSON.parse(decodedText);
        await api.post('/attendance/mark-qr', { token });
        toast.success('Attendance marked successfully!');
        scanner.clear();
        onSuccess?.();
      } catch (err) {
        toast.error(err.response?.data?.message || 'Invalid QR code');
      }
    }, () => {});

    return () => scanner.clear().catch(() => {});
  }, [onSuccess]);

  return (
    <div className="mb-4">
      <div id="qr-reader" className="w-full" />
      <button onClick={onClose} className="btn-secondary w-full mt-2 text-sm">Cancel</button>
    </div>
  );
}
