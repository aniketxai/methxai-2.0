import { useEffect, useState } from 'react';
import { Camera, Scan as ScanIcon, CircleCheck as CheckCircle, RotateCcw, Save, Eye, Pill, Calendar, Hash, Upload, Image as ImageIcon } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import LEDIndicator from '../components/ui/LEDIndicator';
import { analyzeImage, addMedicine } from '../services/api';

const MAX_IMAGE_DIMENSION = 1400;
const JPEG_QUALITY = 0.72;

async function optimizeImageFile(file) {
  const imageUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error || new Error('Failed to read image'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Failed to load image'));
    image.src = imageUrl;
  });

  const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas not supported');
  }

  ctx.drawImage(img, 0, 0, width, height);

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob((result) => {
      if (!result) {
        reject(new Error('Failed to compress image'));
        return;
      }
      resolve(result);
    }, 'image/jpeg', JPEG_QUALITY);
  });

  const optimizedName = file.name.replace(/\.[^.]+$/, '') || 'medicine-label';
  return new File([blob], `${optimizedName}.jpg`, { type: 'image/jpeg' });
}

function CameraFeed({ streamUrl, previewImage, previewName, scanning }) {
  const hasImage = Boolean(previewImage || streamUrl);
  const previewSrc = previewImage || streamUrl;
  const title = previewImage ? 'Uploaded Medicine Image' : 'ESP32-CAM Live Feed';
  const label = previewImage ? (previewName || 'LOCAL IMAGE') : (streamUrl ? 'STREAMING' : 'STANDBY');

  return (
    <div className="neumorphic relative p-5" style={{ borderRadius: 18 }}>
      <div className="screw" style={{ top: 8, left: 8 }} />
      <div className="screw" style={{ top: 8, right: 8 }} />
      <div className="screw" style={{ bottom: 8, left: 8 }} />
      <div className="screw" style={{ bottom: 8, right: 8 }} />

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Camera size={16} color="#ff4757" />
          <span className="font-mono font-bold" style={{ fontSize: '0.72rem', letterSpacing: '0.1em', color: '#2d3436', textTransform: 'uppercase' }}>
            {title}
          </span>
        </div>
        <LEDIndicator status={hasImage ? 'green' : 'red'} size={8} label={label} />
      </div>

      <div
        className="neumorphic-inset relative overflow-hidden"
        style={{
          borderRadius: 14,
          height: 'min(62vh, 460px)',
          background: '#1a1f2e',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {previewSrc ? (
          <img
            src={previewSrc}
            alt={previewImage ? 'Uploaded medicine label' : 'ESP32-CAM Stream'}
            style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#0f172a' }}
            onError={e => { e.target.style.display = 'none'; }}
          />
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: 'rgba(255,71,87,0.1)',
                border: '2px solid rgba(255,71,87,0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Camera size={28} color="#ff4757" strokeWidth={1.5} />
            </div>
            <p className="font-mono text-center" style={{ fontSize: '0.72rem', color: '#636e72', lineHeight: 1.6 }}>
              NO IMAGE PROVIDED<br />
              <span style={{ color: '#5f6b78', fontSize: '0.65rem', fontWeight: 600 }}>Upload a medicine label image or enter a stream URL below</span>
            </p>
          </div>
        )}

        {scanning && (
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ background: 'rgba(0,0,0,0.6)', zIndex: 10 }}
          >
            <div className="flex flex-col items-center gap-3">
              <div
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: '50%',
                  border: '3px solid transparent',
                  borderTopColor: '#ff4757',
                  borderRightColor: '#ff4757',
                  animation: 'spin 1s linear infinite',
                }}
              />
              <p className="font-mono" style={{ fontSize: '0.7rem', color: 'white', letterSpacing: '0.1em' }}>
                SCANNING...
              </p>
            </div>
          </div>
        )}

        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <div className="led-red rounded-full" style={{ width: 8, height: 8, background: '#ff4757' }} />
          <span className="font-mono" style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.7)', letterSpacing: '0.1em' }}>REC</span>
        </div>

        <div
          className="absolute bottom-3 right-3 font-mono"
          style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.5)' }}
        >
          ESP32-CAM • 2.0MP
        </div>

        <div className="absolute top-3 right-3 flex flex-col gap-1">
          {[0, 1, 2].map(i => (
            <div key={i} style={{ width: 20, height: 2, background: 'rgba(255,255,255,0.2)', borderRadius: 1 }} />
          ))}
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function extractExpiryFromRawText(rawText) {
  const text = String(rawText || '');
  if (!text.trim()) return '';

  const ymd = text.match(/\b(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})\b/);
  if (ymd) {
    const [, y, m, d] = ymd;
    return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  const dmy = text.match(/\b(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})\b/);
  if (dmy) {
    let [, d, m, y] = dmy;
    if (y.length === 2) y = `20${y}`;
    return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  return '';
}

function isMissingField(value) {
  const normalized = String(value || '').trim().toLowerCase();
  return !normalized || normalized === 'not detected' || normalized === 'unknown' || normalized === 'manufacturer' || normalized === 'batch no.';
}

function extractManufacturerFromRawText(rawText) {
  const lines = String(rawText || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (!lines.length) return '';

  const fieldHeaderRegex = /^(medicine\s*name|dosage|expiry\s*date|manufacturer|batch\s*no\.?|quantity|status)$/i;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!/manufacturer/i.test(line)) continue;

    const inline = line.replace(/manufacturer\s*[:.-]?/i, '').trim();
    if (inline && !fieldHeaderRegex.test(inline) && !/not\s*detected/i.test(inline)) {
      return inline;
    }

    for (let offset = 1; offset <= 3; offset += 1) {
      const next = lines[i + offset] || '';
      if (!next || fieldHeaderRegex.test(next) || /not\s*detected/i.test(next)) continue;
      return next;
    }
  }

  const orgLine = lines.find((line) => /(manufactured\s*by|mfg\.?\s*by|pharma|labs?|ltd\.?|limited)/i.test(line));
  return orgLine || '';
}

function extractBatchNoFromRawText(rawText) {
  const text = String(rawText || '');
  if (!text.trim()) return '';

  const inline = text.match(/\b(?:batch|lot|b\.?\s*no|bn)\b[^A-Z0-9]{0,10}([A-Z0-9-]{4,})/i);
  if (inline?.[1] && !/^\d{4}-\d{2}-\d{2}$/.test(inline[1])) {
    return inline[1];
  }

  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  for (let i = 0; i < lines.length; i += 1) {
    if (!/\b(batch|lot|b\.?\s*no|bn)\b/i.test(lines[i])) continue;

    const sameLineToken = lines[i].match(/([A-Z0-9-]{4,})$/i)?.[1];
    if (sameLineToken && !/^(batch|lot|bno|bn)$/i.test(sameLineToken) && !/^\d{4}-\d{2}-\d{2}$/.test(sameLineToken)) {
      return sameLineToken;
    }

    for (let offset = 1; offset <= 2; offset += 1) {
      const next = lines[i + offset] || '';
      const token = next.match(/\b([A-Z0-9-]{4,})\b/i)?.[1];
      if (token && !/not\s*detected/i.test(next) && !/^\d{4}-\d{2}-\d{2}$/.test(token)) {
        return token;
      }
    }
  }

  return '';
}

function OCRResult({ result, onConfirm, onRetry }) {
  const fallbackExpiry = extractExpiryFromRawText(result.rawText);
  const fallbackManufacturer = extractManufacturerFromRawText(result.rawText);
  const fallbackBatchNo = extractBatchNoFromRawText(result.rawText);

  const expiryDisplay = result.expiryDate && result.expiryDate !== 'Not detected'
    ? result.expiryDate
    : (fallbackExpiry || 'Not detected');
  const manufacturerDisplay = isMissingField(result.manufacturer)
    ? (fallbackManufacturer || 'Not detected')
    : result.manufacturer;
  const batchNoDisplay = isMissingField(result.batchNo)
    ? (fallbackBatchNo || 'Not detected')
    : result.batchNo;

  const fields = [
    { label: 'Medicine Name', value: result.medicineName, icon: Pill, color: '#0984e3' },
    { label: 'Dosage', value: result.dosage, icon: Hash, color: '#00d2a0' },
    { label: 'Expiry Date', value: expiryDisplay, icon: Calendar, color: '#ffa502' },
    { label: 'Manufacturer', value: manufacturerDisplay, icon: Eye, color: '#a29bfe' },
    { label: 'Batch No.', value: batchNoDisplay, icon: Hash, color: '#636e72' },
    { label: 'Quantity', value: result.quantity, icon: Hash, color: '#6c5ce7' },
    { label: 'Status', value: result.status, icon: CheckCircle, color: result.status === 'danger' ? '#ff4757' : result.status === 'warning' ? '#ffa502' : '#00d2a0' },
  ];
  const rawText = String(result.rawText || '').trim() || 'No OCR text found';

  return (
    <div className="neumorphic relative p-5" style={{ borderRadius: 18 }}>
      <div className="screw" style={{ top: 8, left: 8 }} />
      <div className="screw" style={{ top: 8, right: 8 }} />
      <div className="screw" style={{ bottom: 8, left: 8 }} />
      <div className="screw" style={{ bottom: 8, right: 8 }} />

      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <CheckCircle size={16} color="#00d2a0" />
          <span className="font-mono font-bold" style={{ fontSize: '0.72rem', letterSpacing: '0.1em', color: '#2d3436', textTransform: 'uppercase' }}>
            OCR Result
          </span>
        </div>
        <LEDIndicator status="green" size={8} label="PARSED OK" />
      </div>

      <div className="space-y-3 mb-5">
        {fields.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="neumorphic-inset p-3 flex items-center gap-3"
            style={{ borderRadius: 12 }}
          >
            <div
              className="shrink-0 flex items-center justify-center rounded-lg"
              style={{ width: 34, height: 34, background: `${color}18`, border: `1px solid ${color}30` }}
            >
              <Icon size={15} color={color} />
            </div>
            <div>
              <p className="font-mono" style={{ fontSize: '0.6rem', color: '#5f6b78', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 700 }}>
                {label}
              </p>
              <p className="font-mono font-semibold" style={{ fontSize: '0.85rem', color: '#2d3436' }}>
                {value}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="neumorphic-inset p-3 mb-5" style={{ borderRadius: 12 }}>
        <p
          className="font-mono"
          style={{ fontSize: '0.6rem', color: '#5f6b78', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 700, marginBottom: 8 }}
        >
          OCR Text
        </p>
        <textarea
          value={rawText}
          readOnly
          rows={10}
          className="w-full"
          style={{
            borderRadius: 10,
            border: '1px solid #dfe6e9',
            background: '#f8fafc',
            color: '#2d3436',
            fontFamily: 'monospace',
            fontSize: '0.75rem',
            lineHeight: 1.5,
            padding: 10,
            resize: 'vertical',
            whiteSpace: 'pre-wrap',
          }}
        />
      </div>

      <div className="flex gap-3">
        <Button variant="default" size="md" onClick={onRetry} className="flex-1">
          <RotateCcw size={14} />
          Retry
        </Button>
        <Button variant="accent" size="md" onClick={onConfirm} className="flex-1">
          <Save size={14} />
          Confirm & Save
        </Button>
      </div>
    </div>
  );
}

function EmptyOCR() {
  return (
    <div className="neumorphic relative p-5 flex flex-col items-center justify-center gap-4" style={{ borderRadius: 18, minHeight: 200 }}>
      <div className="screw" style={{ top: 8, left: 8 }} />
      <div className="screw" style={{ top: 8, right: 8 }} />
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: '50%',
          background: 'rgba(116,185,255,0.1)',
          border: '2px dashed rgba(116,185,255,0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ScanIcon size={24} color="#74b9ff" strokeWidth={1.5} />
      </div>
      <div className="text-center">
        <p className="font-mono font-semibold" style={{ fontSize: '0.8rem', color: '#636e72' }}>
          No OCR Data
        </p>
        <p className="font-mono" style={{ fontSize: '0.68rem', color: '#5f6b78', marginTop: 4, fontWeight: 600 }}>
          Capture an image to extract medicine info
        </p>
      </div>
    </div>
  );
}

export default function Scan({ toast }) {
  const [streamUrl, setStreamUrl] = useState('');
  const [uploadedImageFile, setUploadedImageFile] = useState(null);
  const [uploadedImagePreview, setUploadedImagePreview] = useState('');
  const [uploadedImageName, setUploadedImageName] = useState('');
  const [scanning, setScanning] = useState(false);
  const [ocrResult, setOcrResult] = useState(null);
  const confidenceValue = Number.isFinite(Number(ocrResult?.confidence))
    ? `${Number(ocrResult.confidence).toFixed(1)}%`
    : '--';

  const normalizedOcrResult = ocrResult || {};

  useEffect(() => {
    return () => {
      if (uploadedImagePreview) {
        URL.revokeObjectURL(uploadedImagePreview);
      }
    };
  }, [uploadedImagePreview]);

  const handleImageUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    optimizeImageFile(file)
      .then((optimizedFile) => {
        setUploadedImageFile(optimizedFile);
        setUploadedImagePreview((currentPreview) => {
          if (currentPreview) {
            URL.revokeObjectURL(currentPreview);
          }
          return URL.createObjectURL(optimizedFile);
        });
      setUploadedImageName(file.name);
      toast?.success('Image added for OCR', 'Image Loaded');
      })
      .catch((error) => {
        console.error('Image optimization failed', error);
        toast?.error('Failed to prepare image for OCR', 'Upload Error');
      });
  };

  const handleCapture = async () => {
    if (!streamUrl && !uploadedImageFile) {
      toast?.info('Add a medicine image or enter ESP32-CAM stream URL first', 'Missing Input');
      return;
    }

    setScanning(true);
    setOcrResult(null);
    
    try {
      const payload = uploadedImageFile ? { imageFile: uploadedImageFile } : { streamUrl };
      const result = await analyzeImage(payload);
      if (!result?.data) {
        throw new Error('OCR response missing data');
      }

      setOcrResult(result.data);
      toast?.success('OCR complete — medicine data extracted', 'Scan Successful');
    } catch (error) {
      console.error('OCR failed', error);
      setOcrResult(null);
      toast?.error(error?.message || 'OCR failed to read the image', 'OCR Error');
    } finally {
      setScanning(false);
    }
  };

  const handleConfirm = async () => {
    if (!ocrResult) return;
    
    try {
      const expiryValue = normalizedOcrResult.expiry || normalizedOcrResult.expiryDate;
      const quantityValue = Number(normalizedOcrResult.quantity || 1);
      const statusValue = ['safe', 'warning', 'danger'].includes(normalizedOcrResult.status)
        ? normalizedOcrResult.status
        : 'safe';

      const medicineData = {
        name: normalizedOcrResult.name || normalizedOcrResult.medicineName,
        dosage: normalizedOcrResult.dosage,
        expiry: expiryValue,
        quantity: Number.isFinite(quantityValue) && quantityValue > 0 ? quantityValue : 1,
        status: statusValue,
      };
      
      await addMedicine(medicineData);
      toast?.success(`${medicineData.name} saved to inventory`, 'Medicine Saved');
      setOcrResult(null);
    } catch (error) {
      toast?.error(error.message || 'Failed to save medicine', 'Error');
    }
  };

  const handleRetry = () => {
    setOcrResult(null);
    toast?.info('Cleared — capture again to retry', 'Reset');
  };

  const handleClearInputs = () => {
    setStreamUrl('');
    setUploadedImageFile(null);
    if (uploadedImagePreview) {
      URL.revokeObjectURL(uploadedImagePreview);
    }
    setUploadedImagePreview('');
    setUploadedImageName('');
    setOcrResult(null);
    toast?.info('Inputs cleared', 'Reset');
  };

  return (
    <div className="p-5 lg:p-7 space-y-8 slide-in">
      <div>
        <h2 className="font-bold" style={{ fontSize: '1.3rem', color: '#2d3436' }}>ESP32-CAM Scanner</h2>
        <p className="font-mono" style={{ fontSize: '0.68rem', color: '#5f6b78', letterSpacing: '0.08em', fontWeight: 600 }}>
          OPTICAL CHARACTER RECOGNITION — MEDICINE LABEL SCANNER
        </p>
      </div>

      <div
        className="neumorphic-inset p-4 flex flex-col sm:flex-row items-end gap-3"
        style={{ borderRadius: 14 }}
      >
        <Input
          label="ESP32-CAM Stream URL"
          value={streamUrl}
          onChange={e => setStreamUrl(e.target.value)}
          placeholder="http://192.168.1.x/stream"
          icon={<Camera size={15} />}
          mono
          className="flex-1 min-w-0"
        />
        <div className="flex gap-2 shrink-0">
          <Button variant="default" size="md" onClick={handleClearInputs}>
            <RotateCcw size={13} />
            Clear All
          </Button>
          <Button variant="accent" size="md" onClick={handleCapture} disabled={scanning}>
            <ScanIcon size={14} />
            {scanning ? 'Scanning...' : 'Run OCR'}
          </Button>
        </div>
      </div>

      <div className="neumorphic-inset p-4" style={{ borderRadius: 14 }}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono font-bold" style={{ fontSize: '0.72rem', letterSpacing: '0.1em', color: '#2d3436', textTransform: 'uppercase' }}>
              Add Medicine Image
            </p>
            <p className="font-mono" style={{ fontSize: '0.68rem', color: '#5f6b78', marginTop: 4, fontWeight: 600 }}>
              Upload a label image, then run OCR to extract medicine details.
            </p>
          </div>

          <label className="inline-flex items-center gap-2 cursor-pointer" style={{ alignSelf: 'flex-start' }}>
            <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            <span className="inline-flex items-center gap-2 rounded-lg px-4 py-2 font-mono text-white" style={{ background: '#0984e3', fontSize: '0.72rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              <Upload size={14} />
              Choose Image
            </span>
          </label>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <ImageIcon size={14} color="#74b9ff" />
          <p className="font-mono" style={{ fontSize: '0.68rem', color: '#5f6b78', fontWeight: 600 }}>
            {uploadedImageName || 'No image selected yet'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CameraFeed streamUrl={streamUrl} previewImage={uploadedImagePreview} previewName={uploadedImageName} scanning={scanning} />
        {ocrResult ? (
          <OCRResult result={normalizedOcrResult} onConfirm={handleConfirm} onRetry={handleRetry} />
        ) : (
          <EmptyOCR />
        )}
      </div>

      <div className="neumorphic relative p-5" style={{ borderRadius: 18 }}>
        <div className="screw" style={{ top: 8, left: 8 }} />
        <div className="screw" style={{ top: 8, right: 8 }} />
        <h3
          className="font-mono font-bold mb-3"
          style={{ fontSize: '0.72rem', letterSpacing: '0.1em', color: '#2d3436', textTransform: 'uppercase' }}
        >
          Scanner Diagnostics
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Camera Status', value: 'READY', color: '#00d2a0', status: 'green' },
            { label: 'OCR Engine', value: 'v3.2.1', color: '#74b9ff', status: 'green' },
            { label: 'Resolution', value: '1600x1200', color: '#636e72', status: 'green' },
            { label: 'Confidence', value: confidenceValue, color: '#00d2a0', status: confidenceValue === '--' ? 'red' : 'green' },
          ].map(({ label, value, color, status }) => (
            <div key={label} className="neumorphic-inset p-3" style={{ borderRadius: 12 }}>
              <LEDIndicator status={status} size={7} label={label} className="mb-1" />
              <p className="font-mono font-bold" style={{ fontSize: '0.8rem', color }}>{value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
