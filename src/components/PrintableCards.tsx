import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Printer, X } from 'lucide-react';
import type { AnimalProfile, Consultation, HealthLog } from '../lib/types';

interface HealthCardModalProps {
  animal: AnimalProfile | null;
  ownerName: string;
  logs: HealthLog[];
  onClose: () => void;
}

export const AnimalHealthCardModal: React.FC<HealthCardModalProps> = ({
  animal,
  ownerName,
  logs,
  onClose,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState('');

  useEffect(() => {
    if (!animal) return;
    const payload = `ZENVORA-HEALTH-CARD|${animal.name}|${animal.species}|${animal.breed || 'N/A'}|OWNER:${ownerName}|LOGS:${logs.length}|ID:${animal.id}`;
    void QRCode.toDataURL(payload, {
      width: 148,
      margin: 1,
      color: { dark: '#22251d', light: '#ffffff' },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(''));
  }, [animal, ownerName, logs.length]);

  if (!animal) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1f18]/60 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Printable Animal Health Card"
    >
      <div className="zenvora-printable w-full max-w-2xl bg-white rounded-3xl border border-[#22251d]/10 p-7 sm:p-9 max-h-[92vh] overflow-y-auto shadow-xl">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#22251d]/10">
          <div>
            <p className="text-xs font-semibold text-[#6f8c30]">Zenvora Digital Health Card</p>
            <h2 className="font-display text-3xl font-semibold text-[#22251d] mt-0.5">
              {animal.name}
            </h2>
            <p className="text-sm text-[#585d4f] capitalize mt-1">
              {animal.species}
              {animal.breed ? ` · ${animal.breed}` : ''}
              {animal.ageLabel ? ` · ${animal.ageLabel}` : ''}
            </p>
          </div>
          <div className="flex items-start gap-3">
            {qrDataUrl && (
              <img
                src={qrDataUrl}
                alt={`QR code for ${animal.name}`}
                className="w-24 h-24 rounded-xl border border-[#22251d]/10 p-1 bg-white"
              />
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close health card"
              className="no-print w-9 h-9 rounded-full flex items-center justify-center text-[#585d4f] hover:bg-[#f4f3ec]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-5 border-b border-[#22251d]/10 text-xs">
          <div>
            <p className="text-[#585d4f]">Owner</p>
            <p className="font-semibold text-[#22251d] mt-0.5">{ownerName}</p>
          </div>
          <div>
            <p className="text-[#585d4f]">Weight</p>
            <p className="font-mono font-semibold text-[#22251d] tabular-nums mt-0.5">
              {animal.weightKg} kg
            </p>
          </div>
          <div>
            <p className="text-[#585d4f]">Milk yield</p>
            <p className="font-mono font-semibold text-[#22251d] tabular-nums mt-0.5">
              {animal.milkYieldLiters > 0 ? `${animal.milkYieldLiters} L/day` : '—'}
            </p>
          </div>
          <div>
            <p className="text-[#585d4f]">Record ID</p>
            <p className="font-mono text-[#22251d] mt-0.5 truncate">{animal.id.slice(0, 10)}</p>
          </div>
        </div>

        {animal.notes && (
          <div className="py-4 border-b border-[#22251d]/10">
            <p className="text-xs font-medium text-[#585d4f] mb-1">Medical & feeding notes</p>
            <p className="text-sm text-[#22251d] leading-relaxed">{animal.notes}</p>
          </div>
        )}

        <div className="py-5">
          <h3 className="font-display text-base font-semibold text-[#22251d] mb-3">
            Vaccination, medication & health history
          </h3>
          {logs.length === 0 ? (
            <p className="text-xs text-[#585d4f]">No health records attached to this animal yet.</p>
          ) : (
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#22251d]/15 text-left text-[#585d4f]">
                  <th className="py-2 pr-3 font-medium">Entry</th>
                  <th className="py-2 pr-3 font-medium">Type</th>
                  <th className="py-2 pr-3 font-medium">Date</th>
                  <th className="py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#22251d]/8">
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2 pr-3 font-medium text-[#22251d]">{l.title}</td>
                    <td className="py-2 pr-3 capitalize text-[#585d4f]">
                      {l.logType.replace('_', ' ')}
                    </td>
                    <td className="py-2 pr-3 font-mono tabular-nums text-[#585d4f]">
                      {l.dueDate || '—'}
                    </td>
                    <td className="py-2 capitalize text-[#6f8c30] font-medium">{l.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="pt-4 border-t border-[#22251d]/10 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] text-[#585d4f]">
            Generated by Zenvora · Scan QR code to verify record reference.
          </p>
          <div className="no-print flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#6f8c30] text-white text-xs font-medium hover:bg-[#5a7325]"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface PrescriptionModalProps {
  consultation: Consultation | null;
  onClose: () => void;
}

export const PrescriptionModal: React.FC<PrescriptionModalProps> = ({
  consultation,
  onClose,
}) => {
  if (!consultation) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1f18]/60 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Printable Digital Prescription"
    >
      <div className="zenvora-printable w-full max-w-xl bg-white rounded-3xl border border-[#22251d]/10 p-7 sm:p-9 shadow-xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#22251d]/10">
          <div>
            <p className="text-xs font-semibold text-[#6f8c30]">Zenvora Digital Prescription</p>
            <h2 className="font-display text-2xl font-semibold text-[#22251d] mt-0.5">
              {consultation.vetName || 'Licensed Veterinarian'}
            </h2>
            <p className="text-xs font-mono text-[#585d4f] mt-0.5">
              License: {consultation.vetLicense || 'Verified Zenvora Vet'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close prescription"
            className="no-print w-9 h-9 rounded-full flex items-center justify-center text-[#585d4f] hover:bg-[#f4f3ec]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 py-4 border-b border-[#22251d]/10 text-xs">
          <div>
            <p className="text-[#585d4f]">Patient</p>
            <p className="font-semibold text-[#22251d] mt-0.5">
              {consultation.animalName} ({consultation.species})
            </p>
          </div>
          <div>
            <p className="text-[#585d4f]">Owner</p>
            <p className="font-semibold text-[#22251d] mt-0.5">{consultation.ownerName}</p>
          </div>
        </div>

        <div className="py-5 space-y-4">
          <div className="bg-[#f4f3ec] rounded-2xl p-5 space-y-2.5">
            <p className="text-xs font-semibold text-[#6f8c30]">Rx · Prescribed Medicine</p>
            <p className="font-display text-xl font-semibold text-[#22251d]">
              {consultation.rxMedicine || 'Supportive home care'}
            </p>
            <div className="grid grid-cols-3 gap-3 text-xs pt-2 border-t border-[#22251d]/10">
              <div>
                <p className="text-[#585d4f]">Dosage</p>
                <p className="font-medium text-[#22251d]">{consultation.rxDosage || '—'}</p>
              </div>
              <div>
                <p className="text-[#585d4f]">Frequency</p>
                <p className="font-medium text-[#22251d]">{consultation.rxFrequency || '—'}</p>
              </div>
              <div>
                <p className="text-[#585d4f]">Duration</p>
                <p className="font-medium text-[#22251d]">{consultation.rxDurationDays || '—'}</p>
              </div>
            </div>
          </div>

          {consultation.rxInstructions && (
            <div>
              <p className="text-xs font-medium text-[#585d4f] mb-1">Instructions</p>
              <p className="text-sm text-[#22251d] leading-relaxed">{consultation.rxInstructions}</p>
            </div>
          )}

          {consultation.vetReply && (
            <div>
              <p className="text-xs font-medium text-[#585d4f] mb-1">Clinical advice</p>
              <p className="text-sm text-[#3d4235] leading-relaxed">{consultation.vetReply}</p>
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-[#22251d]/10 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] text-[#585d4f] max-w-xs">
            Remote prescription guidance does not replace urgent in-person clinic care.
          </p>
          <button
            type="button"
            onClick={() => window.print()}
            className="no-print inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#6f8c30] text-white text-xs font-medium hover:bg-[#5a7325]"
          >
            <Printer className="w-3.5 h-3.5" />
            Print / Save PDF
          </button>
        </div>
      </div>
    </div>
  );
};
