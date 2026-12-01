'use client';

import React, { useState } from 'react';
import {
  ScanLine,
  UploadCloud,
  FileText,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Image as ImageIcon,
  ArrowRight,
  HelpCircle,
} from 'lucide-react';
import PrescriptionReviewModal from '@/components/PrescriptionReviewModal';

const SAMPLE_PRESCRIPTIONS = [
  {
    title: 'Dr. Evelyn Reed (Endocrinology & Cardio)',
    subtitle: 'Metformin 500mg BID + Atorvastatin 20mg QHS',
    text: `Beacon Hill Endocrinology & Primary Care
Dr. Evelyn Reed, MD - Lic #49281
Patient: Sarah Mitchell | Date: Nov 28, 2026
Rx:
1) Metformin HCl 500mg - 1 tab PO BID with meals. Qty: 60.
2) Atorvastatin 20mg - 1 tab PO QHS at night. Qty: 30.
Sig: Take with water. Check blood glucose weekly.
Refills: 2`,
  },
  {
    title: 'Dr. Marcus Vance (ENT & Pulmonary)',
    subtitle: 'Amoxicillin 500mg TID + Pantoprazole 40mg',
    text: `Metro Health ENT Specialty Center
Dr. Marcus Vance, MD
Patient: Sarah Mitchell | Date: Nov 29, 2026
Rx:
1) Amoxicillin 500mg - 1 cap TID every 8 hours for 7 days. Qty: 21. Complete entire course.
2) Pantoprazole 40mg - 1 tab daily 30 min before breakfast. Qty: 14.
Note: Take amoxicillin with plenty of water.`,
  },
  {
    title: 'Dr. Anita Desai (Allergy & Respiratory)',
    subtitle: 'Cetirizine 10mg + Salbutamol Inhaler (Low confidence demo)',
    text: `City Allergy Center
Dr. Anita Desai, MD
Patient: Sarah Mitchell | Date: Nov 30, 2026
Rx:
1) Cetirizine 10mg - 1 tab once daily at bedtime for seasonal allergies. Qty: 30.
2) ?Illegible asthma puff inhaler 100mcg - 2 puffs PRN shortness of breath.
Sig: [Signature smudged / uncertain dosage]`,
  },
];

export default function PrescriptionScannerPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [scanResult, setScanResult] = useState<any>(null);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successToast, setSuccessToast] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setErrorMessage('');
    }
  };

  const runAnalysisWithImage = async (base64Data: string, mimeType: string, fileName: string) => {
    setAnalyzing(true);
    setErrorMessage('');
    try {
      const res = await fetch('/api/ocr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64Data,
          mimeType,
          fileName,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Prescription analysis failed');

      setScanResult({
        ...data.result,
        prescriptionId: data.prescriptionId,
      });
      setIsReviewOpen(true);
    } catch (err: any) {
      setErrorMessage(err.message || 'Scanning failed');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleUploadScan = () => {
    if (!selectedFile) {
      setErrorMessage('Please select a prescription image or document first.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      runAnalysisWithImage(base64, selectedFile.type, selectedFile.name);
    };
    reader.onerror = () => {
      setErrorMessage('Failed to read the file.');
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleSampleScan = async (sampleText: string, sampleTitle: string) => {
    setAnalyzing(true);
    setErrorMessage('');
    try {
      const res = await fetch('/api/ocr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawText: sampleText,
          fileName: `${sampleTitle.toLowerCase().replace(/[^a-z0-9]/g, '_')}.txt`,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to scan sample prescription');

      setScanResult({
        ...data.result,
        prescriptionId: data.prescriptionId,
      });
      setIsReviewOpen(true);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error occurred');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {successToast && (
        <div className="fixed bottom-5 right-5 z-50 bg-navy-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2.5 text-xs font-semibold animate-in slide-in-from-bottom-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-navy-900 flex items-center gap-2.5">
          <ScanLine className="w-6 h-6 text-brand-600" />
          <span>Prescription Scanner (OCR + AI)</span>
        </h1>
        <p className="text-xs sm:text-sm text-navy-500 mt-1 max-w-2xl">
          Upload handwritten or printed medical prescriptions. Our AI and OCR engine transcribe doctor notes, extract dosage instructions, and provide an interactive verification screen before adding to your inventory.
        </p>
      </div>

      {/* Safety Notice */}
      <div className="bg-amber-50/80 border border-amber-200/90 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5">
        <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-900 space-y-1">
          <p className="font-bold">Clinical Safety Protocol:</p>
          <p className="text-amber-800 leading-relaxed">
            Prescriptions are <strong>never automatically finalized</strong> without your explicit confirmation. MediTrack AI strictly flags unclear handwriting or ambiguous medicine names with review warnings and never makes unsubstantiated guesses.
          </p>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Upload & Scanner Box */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-card">
        <div className="max-w-2xl mx-auto">
          <label className="border-2 border-dashed border-brand-200 hover:border-brand-500 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-colors bg-brand-50/30 hover:bg-brand-50/60 block text-center">
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="w-16 h-16 rounded-2xl bg-white shadow-sm border border-brand-100 flex items-center justify-center text-brand-600 mb-3 mx-auto">
              {previewUrl ? (
                <ImageIcon className="w-8 h-8" />
              ) : (
                <UploadCloud className="w-8 h-8" />
              )}
            </div>
            <p className="text-sm font-bold text-navy-900">
              {selectedFile ? selectedFile.name : 'Click or drag & drop prescription image'}
            </p>
            <p className="text-xs text-navy-500 mt-1">
              Supports JPEG, PNG, WEBP, or PDF up to 10MB
            </p>
            {selectedFile && (
              <span className="mt-3 inline-block text-[11px] font-semibold bg-brand-100 text-brand-800 px-3 py-1 rounded-full">
                Ready to scan: {(selectedFile.size / 1024).toFixed(1)} KB
              </span>
            )}
          </label>

          {/* Action Button */}
          <div className="mt-6 flex justify-center">
            <button
              onClick={handleUploadScan}
              disabled={!selectedFile || analyzing}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white text-sm font-semibold shadow-md transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span>{analyzing ? 'Analyzing with Gemini AI...' : 'Scan & Extract Medicines'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Instant Demo Prescriptions Section */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-card">
        <div className="mb-4">
          <h3 className="text-base font-bold text-navy-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-brand-600" />
            <span>Instant Demo Prescriptions</span>
          </h3>
          <p className="text-xs text-navy-500 mt-0.5">
            Don't have a prescription image on hand? Click any clinical preset below to test real-time OCR transcription, structured parsing, and inventory review.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SAMPLE_PRESCRIPTIONS.map((sample, idx) => (
            <div
              key={idx}
              className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col justify-between hover:border-brand-300 hover:bg-brand-50/20 transition-all"
            >
              <div>
                <span className="text-[10px] font-bold text-brand-700 bg-brand-100/70 px-2 py-0.5 rounded-full uppercase">
                  Sample {idx + 1}
                </span>
                <h4 className="text-sm font-bold text-navy-900 mt-2">{sample.title}</h4>
                <p className="text-xs text-brand-600 font-medium mt-0.5">{sample.subtitle}</p>
                <pre className="mt-3 p-2.5 bg-white rounded-xl border border-slate-200 text-[11px] text-navy-600 font-mono overflow-x-auto whitespace-pre-wrap max-h-36">
                  {sample.text}
                </pre>
              </div>

              <button
                type="button"
                disabled={analyzing}
                onClick={() => handleSampleScan(sample.text, sample.title)}
                className="mt-4 w-full py-2 rounded-xl bg-white border border-brand-200 hover:bg-brand-600 hover:text-white text-brand-700 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm"
              >
                <span>Extract with AI</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Review Modal */}
      {scanResult && (
        <PrescriptionReviewModal
          isOpen={isReviewOpen}
          onClose={() => setIsReviewOpen(false)}
          scanData={scanResult}
          onConfirmed={() => {
            setSuccessToast('✓ Confirmed medicines successfully added to your inventory & reminders!');
            setTimeout(() => setSuccessToast(''), 4500);
          }}
        />
      )}
    </div>
  );
}
