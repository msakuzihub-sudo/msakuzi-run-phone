import { useEffect, useRef, useState } from 'react';
import { Camera, Download, Trash2, Video, VideoOff } from 'lucide-react';
import { PhotoSnap } from '../../types/emulator';

interface Props {
  photos: PhotoSnap[];
  onPhotosChange: (photos: PhotoSnap[]) => void;
  onCaptureLog: (msg: string) => void;
}

const FILTERS = [
  { id: 'none', label: 'Original', css: 'none' },
  { id: 'mono', label: 'Mono', css: 'grayscale(1) contrast(1.15)' },
  { id: 'warm', label: 'Warm', css: 'sepia(0.35) saturate(1.2)' },
  { id: 'cool', label: 'Cool', css: 'hue-rotate(18deg) contrast(1.05)' },
];

export function CameraApp({ photos, onPhotosChange, onCaptureLog }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [live, setLive] = useState(false);
  const [camError, setCamError] = useState<string | null>(null);
  const [filterId, setFilterId] = useState('none');
  const [showGallery, setShowGallery] = useState(false);
  const [flash, setFlash] = useState(false);

  const activeFilter = FILTERS.find((f) => f.id === filterId) ?? FILTERS[0];

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setLive(false);
  };

  const startCamera = async () => {
    setCamError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCamError('Camera access is not available in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setLive(true);
    } catch {
      setCamError('Could not enable webcam. You can still take a styled studio snapshot below.');
    }
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const capture = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.filter = activeFilter.css;
    if (live && videoRef.current && videoRef.current.readyState >= 2) {
      const vw = videoRef.current.videoWidth;
      const vh = videoRef.current.videoHeight;
      const ratio = Math.max(canvas.width / vw, canvas.height / vh);
      const sw = canvas.width / ratio;
      const sh = canvas.height / ratio;
      ctx.drawImage(videoRef.current, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, canvas.width, canvas.height);
    } else {
      const grad = ctx.createLinearGradient(0, 0, 480, 640);
      grad.addColorStop(0, '#0F172A');
      grad.addColorStop(0.5, '#0F766E');
      grad.addColorStop(1, '#334155');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 480, 640);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = '600 22px system-ui, sans-serif';
      ctx.fillText('Msakuzi Run Photo', 32, 560);
      ctx.font = '400 14px monospace';
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fillText(new Date().toLocaleString('en-GB'), 32, 588);
      ctx.fillText(`Filter: ${activeFilter.label}`, 32, 610);
    }

    const dataUrl = canvas.toDataURL('image/png');
    const item: PhotoSnap = {
      id: `snap-${Date.now()}`,
      dataUrl,
      filter: activeFilter.label,
      createdAt: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
    };

    setFlash(true);
    window.setTimeout(() => setFlash(false), 120);
    onPhotosChange([item, ...photos].slice(0, 20));
    onCaptureLog(`Photo captured (${activeFilter.label})`);
  };

  if (showGallery) {
    return (
      <div className="h-full bg-[#090D12] text-white flex flex-col p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold">Gallery ({photos.length})</h2>
          <button onClick={() => setShowGallery(false)} className="text-xs text-teal-400 font-medium">
            Back to Camera
          </button>
        </div>
        {photos.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-xs text-slate-400">
            No photos captured yet.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 overflow-y-auto phone-scroll pb-4">
            {photos.map((p) => (
              <div key={p.id} className="rounded-xl overflow-hidden bg-slate-900 border border-slate-800">
                <img src={p.dataUrl} alt={`Photo ${p.createdAt}`} className="w-full aspect-[3/4] object-cover" />
                <div className="p-2 flex items-center justify-between text-[11px] text-slate-300">
                  <span>{p.createdAt}</span>
                  <div className="flex items-center gap-1.5">
                    <a href={p.dataUrl} download={`${p.id}.png`} className="hover:text-teal-400" aria-label="Download">
                      <Download className="w-3.5 h-3.5" />
                    </a>
                    <button
                      onClick={() => onPhotosChange(photos.filter((x) => x.id !== p.id))}
                      className="hover:text-red-400"
                      aria-label="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="h-full bg-black text-white flex flex-col relative">
      {flash && <div className="absolute inset-0 bg-white/80 z-20 pointer-events-none" />}

      <div className="flex items-center justify-between px-4 py-2.5 text-xs">
        <span className="font-medium">Camera</span>
        <button
          onClick={() => (live ? stopCamera() : void startCamera())}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25"
        >
          {live ? <VideoOff className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
          {live ? 'Stop Webcam' : 'Start Webcam'}
        </button>
      </div>

      <div className="flex-1 relative overflow-hidden bg-slate-950 flex items-center justify-center">
        <video
          ref={videoRef}
          muted
          playsInline
          className={`w-full h-full object-cover ${live ? 'block' : 'hidden'}`}
          style={{ filter: activeFilter.css }}
        />
        {!live && (
          <div
            className="w-full h-full flex flex-col items-center justify-center p-6 text-center"
            style={{
              background: 'linear-gradient(160deg, #0F172A 0%, #0F766E 55%, #1E293B 100%)',
              filter: activeFilter.css,
            }}
          >
            <Camera className="w-10 h-10 text-white/70 mb-3" />
            <p className="text-sm font-medium text-white">Photo Studio</p>
            <p className="text-[11px] text-white/75 mt-1 max-w-[220px]">
              {camError || 'Click "Start Webcam" for live camera or take a studio snapshot.'}
            </p>
          </div>
        )}
      </div>

      <div className="flex items-center justify-center gap-2 py-2.5 bg-black">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilterId(f.id)}
            className={`px-3 py-1 rounded-lg text-xs transition-colors ${
              f.id === filterId ? 'bg-white text-black font-semibold' : 'text-white/70 hover:text-white'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between px-6 pb-5 pt-2 bg-black">
        <button
          onClick={() => setShowGallery(true)}
          className="w-11 h-11 rounded-xl border border-white/25 overflow-hidden bg-slate-900 flex items-center justify-center text-[10px]"
          aria-label="Open Gallery"
        >
          {photos[0] ? (
            <img src={photos[0].dataUrl} alt="Latest photo" className="w-full h-full object-cover" />
          ) : (
            'Photos'
          )}
        </button>

        <button
          onClick={capture}
          className="w-16 h-16 rounded-full border-4 border-white flex items-center justify-center active:scale-95 transition-transform"
          aria-label="Capture photo"
        >
          <span className="w-12 h-12 rounded-full bg-white block" />
        </button>

        <div className="w-11 text-right text-[11px] text-white/60 tabular-nums">{photos.length}</div>
      </div>
    </div>
  );
}
