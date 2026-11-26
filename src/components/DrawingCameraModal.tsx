import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Camera,
  Video,
  StopCircle,
  Download,
  Heart,
  Share2,
  Sparkles,
  Volume2,
  RefreshCw,
  Sliders,
  Check,
  Eye,
  Trash2,
  Palette,
  Layers,
  ShieldCheck,
  Play,
  ArrowLeft,
  Home,
  User
} from 'lucide-react';

export interface CapturedMedia {
  id: string;
  type: 'photo' | 'video';
  url: string;
  thumbnailUrl?: string;
  filterUsed: string;
  timestamp: string;
  likes: number;
  personName?: string;
  mode?: 'desenho' | 'normal';
}

interface DrawingCameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'desenho' | 'normal';
  onSpeak?: (text: string) => void;
}

type FilterType = 'cartoon' | 'sketch' | 'comic' | 'neon' | 'original';

export const DrawingCameraModal: React.FC<DrawingCameraModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'desenho',
  onSpeak,
}) => {
  const [cameraMode, setCameraMode] = useState<'desenho' | 'normal'>(initialMode);
  const [personName, setPersonName] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('cartoon');
  const [outlineIntensity, setOutlineIntensity] = useState<number>(35); // Edge threshold
  const [colorLevels, setColorLevels] = useState<number>(6); // Posterization levels
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [hasCameraAccess, setHasCameraAccess] = useState<boolean | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedGallery, setCapturedGallery] = useState<CapturedMedia[]>(() => {
    try {
      const stored = localStorage.getItem('pn_cartoon_gallery');
      if (stored) return JSON.parse(stored);
    } catch {}
    return [];
  });
  const [flashEffect, setFlashEffect] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const animationFrameRef = useRef<number | null>(null);
  const recordingTimerRef = useRef<any>(null);

  // Escape key handler to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Initialize camera stream when open
  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      return;
    }

    if (initialMode) {
      setCameraMode(initialMode);
    }

    startCamera();

    return () => {
      stopCamera();
    };
  }, [isOpen, initialMode]);

  const startCamera = async () => {
    try {
      setCameraError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
        audio: true,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
      setHasCameraAccess(true);
      startCanvasProcessing();
    } catch (err: any) {
      console.warn('Camera access warning, enabling canvas simulated video mode:', err);
      setHasCameraAccess(false);
      setCameraError(
        'Acesso à webcam não concedido ou indisponível no navegador. O modo de demonstração artística está ativado!'
      );
      startCanvasProcessing();
    }
  };

  const stopCamera = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
    }
  };

  // Real-time canvas frame processing with Drawing / Cartoon algorithms
  const startCanvasProcessing = () => {
    let phase = 0;

    const renderFrame = () => {
      const canvas = canvasRef.current;
      const video = videoRef.current;

      if (canvas) {
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (ctx) {
          const width = canvas.width;
          const height = canvas.height;

          if (video && video.readyState >= 2 && !video.paused) {
            // Draw real video stream
            ctx.drawImage(video, 0, 0, width, height);
          } else {
            // Simulated animated humanoid character if camera is off or denied
            phase += 0.04;
            ctx.fillStyle = '#0a0a0f';
            ctx.fillRect(0, 0, width, height);

            // Background subtle grid
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 1;
            for (let x = 0; x < width; x += 30) {
              ctx.beginPath();
              ctx.moveTo(x, 0);
              ctx.lineTo(x, height);
              ctx.stroke();
            }
            for (let y = 0; y < height; y += 30) {
              ctx.beginPath();
              ctx.moveTo(0, y);
              ctx.lineTo(width, y);
              ctx.stroke();
            }

            // Draw cartoon animated avatar
            const cx = width / 2;
            const cy = height / 2 + Math.sin(phase) * 6;

            // Head
            ctx.fillStyle = '#fde047';
            ctx.beginPath();
            ctx.arc(cx, cy, 75, 0, Math.PI * 2);
            ctx.fill();
            ctx.lineWidth = 4;
            ctx.strokeStyle = '#000000';
            ctx.stroke();

            // Eyes
            ctx.fillStyle = '#000000';
            ctx.beginPath();
            ctx.arc(cx - 24, cy - 12, 10, 0, Math.PI * 2);
            ctx.arc(cx + 24, cy - 12, 10, 0, Math.PI * 2);
            ctx.fill();

            // Pupil highlights
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(cx - 26, cy - 15, 3, 0, Math.PI * 2);
            ctx.arc(cx + 22, cy - 15, 3, 0, Math.PI * 2);
            ctx.fill();

            // Smile
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(cx, cy + 15, 32, 0.2, Math.PI - 0.2);
            ctx.stroke();

            // Comic caption
            ctx.fillStyle = '#06b6d4';
            ctx.font = 'bold 16px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Estúdio de Desenho Jhon Perck', cx, height - 35);
          }

          // Apply pixel filters if not original
          if (activeFilter !== 'original') {
            try {
              const imgData = ctx.getImageData(0, 0, width, height);
              const data = imgData.data;
              const copy = new Uint8ClampedArray(data);

              const step = colorLevels; // Posterization steps
              const threshold = outlineIntensity;

              // Sobel Edge Detection + Posterization
              for (let y = 1; y < height - 1; y++) {
                for (let x = 1; x < width - 1; x++) {
                  const idx = (y * width + x) * 4;

                  // Gray intensities of neighbors for edge detection
                  const getLum = (px: number, py: number) => {
                    const i = (py * width + px) * 4;
                    return 0.299 * copy[i] + 0.587 * copy[i + 1] + 0.114 * copy[i + 2];
                  };

                  const gx =
                    -getLum(x - 1, y - 1) +
                    getLum(x + 1, y - 1) -
                    2 * getLum(x - 1, y) +
                    2 * getLum(x + 1, y) -
                    getLum(x - 1, y + 1) +
                    getLum(x + 1, y + 1);

                  const gy =
                    -getLum(x - 1, y - 1) -
                    2 * getLum(x, y - 1) -
                    getLum(x + 1, y - 1) +
                    getLum(x - 1, y + 1) +
                    2 * getLum(x, y + 1) +
                    getLum(x + 1, y + 1);

                  const edge = Math.sqrt(gx * gx + gy * gy);

                  if (activeFilter === 'cartoon') {
                    // Cartoon: Posterized vivid colors + black ink edges
                    if (edge > threshold) {
                      data[idx] = 0; // Black outline
                      data[idx + 1] = 0;
                      data[idx + 2] = 0;
                    } else {
                      // Posterize colors
                      data[idx] = Math.round(copy[idx] / (256 / step)) * (256 / step);
                      data[idx + 1] = Math.round(copy[idx + 1] / (256 / step)) * (256 / step);
                      data[idx + 2] = Math.round(copy[idx + 2] / (256 / step)) * (256 / step);
                    }
                  } else if (activeFilter === 'sketch') {
                    // Pencil Sketch: White background with black graphite pencil lines
                    if (edge > threshold * 0.7) {
                      data[idx] = 20;
                      data[idx + 1] = 20;
                      data[idx + 2] = 30;
                    } else {
                      const lum = getLum(x, y);
                      const pencilTone = Math.min(255, lum + 60);
                      data[idx] = pencilTone;
                      data[idx + 1] = pencilTone;
                      data[idx + 2] = pencilTone;
                    }
                  } else if (activeFilter === 'comic') {
                    // Comic Pop Art: High contrast + bold ink
                    if (edge > threshold * 0.8) {
                      data[idx] = 10;
                      data[idx + 1] = 10;
                      data[idx + 2] = 10;
                    } else {
                      data[idx] = copy[idx] > 128 ? 255 : 30;
                      data[idx + 1] = copy[idx + 1] > 128 ? 240 : 20;
                      data[idx + 2] = copy[idx + 2] > 128 ? 200 : 80;
                    }
                  } else if (activeFilter === 'neon') {
                    // Cyberpunk Neon Outlines
                    if (edge > threshold * 0.6) {
                      data[idx] = 6;
                      data[idx + 1] = 220;
                      data[idx + 2] = 250;
                    } else {
                      data[idx] = 12;
                      data[idx + 1] = 15;
                      data[idx + 2] = 25;
                    }
                  }
                }
              }

              ctx.putImageData(imgData, 0, 0);
            } catch (e) {
              // Ignore image data exceptions
            }
          }
        }
      }

      animationFrameRef.current = requestAnimationFrame(renderFrame);
    };

    animationFrameRef.current = requestAnimationFrame(renderFrame);
  };

  // Capture still photo with drawing filter applied
  const handleCapturePhoto = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Flash visual
    setFlashEffect(true);
    setTimeout(() => setFlashEffect(false), 200);

    const dataUrl = canvas.toDataURL('image/png');
    const registeredName = personName.trim() || 'Pessoa Registrada';

    const newMedia: CapturedMedia = {
      id: 'photo_' + Date.now(),
      type: 'photo',
      url: dataUrl,
      filterUsed: cameraMode === 'normal' ? 'original' : activeFilter,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      likes: Math.floor(12 + Math.random() * 45),
      personName: registeredName,
      mode: cameraMode,
    };

    const updated = [newMedia, ...capturedGallery];
    setCapturedGallery(updated);
    try {
      localStorage.setItem('pn_cartoon_gallery', JSON.stringify(updated.slice(0, 30)));
      window.dispatchEvent(new Event('pn_gallery_updated'));
    } catch {}

    if (onSpeak) {
      onSpeak(
        `Foto capturada de ${registeredName} no modo ${cameraMode === 'normal' ? 'Normal' : 'Desenho'}! O registro já está salvo e disponível no menu do Jhon Perck!`
      );
    }
  };

  // Start video recording with drawing filter and audio
  const handleToggleVideoRecording = () => {
    if (isRecording) {
      // Stop recording
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      setIsRecording(false);
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      setRecordingSeconds(0);
    } else {
      // Start recording
      const canvas = canvasRef.current;
      if (!canvas) return;

      try {
        const stream = canvas.captureStream(30);

        // Include audio tracks from mic if available
        if (streamRef.current) {
          const audioTracks = streamRef.current.getAudioTracks();
          if (audioTracks.length > 0) {
            stream.addTrack(audioTracks[0]);
          }
        }

        recordedChunksRef.current = [];
        const recorder = new MediaRecorder(stream, {
          mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
            ? 'video/webm;codecs=vp9'
            : 'video/webm',
        });

        recorder.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            recordedChunksRef.current.push(event.data);
          }
        };

        recorder.onstop = () => {
          const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
          const videoUrl = URL.createObjectURL(blob);
          const registeredName = personName.trim() || 'Pessoa Registrada';

          const newMedia: CapturedMedia = {
            id: 'video_' + Date.now(),
            type: 'video',
            url: videoUrl,
            filterUsed: cameraMode === 'normal' ? 'original' : activeFilter,
            timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
            likes: Math.floor(25 + Math.random() * 80),
            personName: registeredName,
            mode: cameraMode,
          };

          setCapturedGallery((prev) => {
            const updated = [newMedia, ...prev];
            try {
              localStorage.setItem('pn_cartoon_gallery', JSON.stringify(updated.slice(0, 30)));
              window.dispatchEvent(new Event('pn_gallery_updated'));
            } catch {}
            return updated;
          });

          if (onSpeak) {
            onSpeak(
              `Vídeo gravado com sucesso de ${registeredName} no modo ${cameraMode === 'normal' ? 'Normal' : 'Desenho'}! O registro da pessoa foi adicionado ao menu do Jhon Perck!`
            );
          }
        };

        recorder.start();
        mediaRecorderRef.current = recorder;
        setIsRecording(true);
        setRecordingSeconds(0);

        recordingTimerRef.current = setInterval(() => {
          setRecordingSeconds((sec) => sec + 1);
        }, 1000);
      } catch (err) {
        console.warn('Error starting video recording:', err);
        alert('Não foi possível iniciar a gravação de vídeo neste navegador.');
      }
    }
  };

  const handleLikeItem = (id: string) => {
    setCapturedGallery((prev) =>
      prev.map((item) => (item.id === id ? { ...item, likes: item.likes + 1 } : item))
    );
  };

  const handleDeleteItem = (id: string) => {
    const updated = capturedGallery.filter((item) => item.id !== id);
    setCapturedGallery(updated);
    try {
      localStorage.setItem('pn_cartoon_gallery', JSON.stringify(updated));
    } catch {}
  };

  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60)
      .toString()
      .padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  if (!isOpen) return null;

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-5xl h-[88vh] min-h-[440px] max-h-[94vh] bg-neutral-950 border-2 border-cyan-500/70 rounded-3xl shadow-[0_0_60px_rgba(6,182,212,0.4)] flex flex-col overflow-hidden">
        
        {/* Glow ambient background */}
        <div className="absolute -top-24 -left-24 w-72 h-72 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* PROMINENT TOP MENU BAR: QUICK CLOSE & RETURN TO MAIN SCREEN */}
        <div className="relative z-30 px-3 sm:px-5 py-2.5 bg-gradient-to-r from-red-950/90 via-neutral-900 to-cyan-950/90 border-b border-red-500/40 flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-red-950/60 transition-transform hover:scale-102 active:scale-95"
            title="Fechar a tela da câmera e voltar para a tela principal"
          >
            <ArrowLeft className="w-4 h-4 text-white" />
            <Home className="w-4 h-4 text-white" />
            <span>← VOLTAR À TELA PRINCIPAL (FECHAR CÂMERA)</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-neutral-300 font-mono hidden md:inline">
              Comando de voz: <em>"Jhon, fecha a câmera"</em> ou tecla <kbd className="px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-200 text-[10px] border border-neutral-700">ESC</kbd>
            </span>
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-xl bg-red-600/30 hover:bg-red-600 text-red-200 hover:text-white border border-red-500/50 font-bold text-xs flex items-center gap-1.5 transition-colors"
              title="Fechar tela da câmera"
            >
              <X className="w-4 h-4" />
              <span>Fechar (X)</span>
            </button>
          </div>
        </div>

        {/* Modal Studio Header */}
        <div className="relative z-10 px-4 sm:px-5 py-3.5 bg-gradient-to-r from-cyan-950/90 via-neutral-900 to-amber-950/60 border-b border-cyan-500/40 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-cyan-500/20 border border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.4)]">
              <Palette className="w-6 h-6 animate-pulse text-cyan-400" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-xl font-black text-white tracking-tight flex items-center gap-2">
                  Câmera & Vídeo com Efeito Desenho
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-mono font-bold border border-amber-500/30 uppercase">
                    Cartoon HD Studio
                  </span>
                </h2>
              </div>
              <p className="text-xs text-neutral-400">
                Grave <strong>vídeos</strong> e tire <strong>fotos</strong> com traço de desenho animado para mostrar e os amigos curtirem!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (onSpeak) {
                  onSpeak(
                    'Olá! Bem-vindo ao Estúdio de Câmera de Desenho! Aqui você transforma seu vídeo em um desenho animado em tempo real, grava vídeos com áudio, tira fotos e baixa tudo para compartilhar com seus amigos!'
                  );
                }
              }}
              className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
              title="Ouvir apresentação de Jhon Perck"
            >
              <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Voz Jhon Perck</span>
            </button>
          </div>
        </div>

        {/* Main Studio Viewport */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-5 flex-1">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            
            {/* Viewport Canvas & Camera (Cols 7) */}
            <div className="lg:col-span-7 flex flex-col items-center">
              
              {/* CAMERA MODE SWITCHER: DESENHO VS NORMAL */}
              <div className="flex items-center gap-2 mb-3 w-full max-w-[560px]">
                <button
                  onClick={() => {
                    setCameraMode('desenho');
                    if (activeFilter === 'original') setActiveFilter('cartoon');
                    if (onSpeak) onSpeak('Modo de Desenho ativado!');
                  }}
                  className={`flex-1 py-2.5 px-3 rounded-2xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all ${
                    cameraMode === 'desenho'
                      ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-black shadow-lg shadow-amber-500/30 ring-2 ring-amber-300'
                      : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
                  }`}
                >
                  <Palette className="w-4 h-4" />
                  <span>🎨 Modo Desenho (Cartoon)</span>
                </button>

                <button
                  onClick={() => {
                    setCameraMode('normal');
                    setActiveFilter('original');
                    if (onSpeak) onSpeak('Modo Normal de câmera real ativado!');
                  }}
                  className={`flex-1 py-2.5 px-3 rounded-2xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all ${
                    cameraMode === 'normal'
                      ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-black shadow-lg shadow-cyan-500/30 ring-2 ring-cyan-300'
                      : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
                  }`}
                >
                  <Camera className="w-4 h-4" />
                  <span>📷 Modo Normal (Câmera Real)</span>
                </button>
              </div>

              <div className="relative w-full max-w-[560px] aspect-[4/3] rounded-3xl overflow-hidden border-2 border-cyan-500/60 bg-neutral-950 shadow-2xl">
                
                {/* Hidden real video element used as source */}
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="hidden"
                />

                {/* Visible Canvas with Real-Time Drawing Shader Filter */}
                <canvas
                  ref={canvasRef}
                  width={640}
                  height={480}
                  className="w-full h-full object-cover"
                />

                {/* White Flash Effect on Shutter */}
                {flashEffect && (
                  <div className="absolute inset-0 bg-white animate-out fade-out duration-200 pointer-events-none" />
                )}

                {/* Recording Badge Overlay */}
                {isRecording && (
                  <div className="absolute top-3 left-3 px-3 py-1.5 rounded-full bg-red-600/90 text-white font-mono text-xs font-black flex items-center gap-2 shadow-lg animate-pulse border border-red-400">
                    <span className="w-2.5 h-2.5 rounded-full bg-white" />
                    <span>GRAVANDO VÍDEO ({formatSeconds(recordingSeconds)})</span>
                  </div>
                )}

                {/* Filter / Mode Label Badge */}
                <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-xl bg-black/75 backdrop-blur-md text-cyan-300 text-[11px] font-mono font-bold border border-cyan-500/40 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    Modo: {cameraMode === 'normal' ? 'CÂMERA REAL (NORMAL)' : `DESENHO (${activeFilter.toUpperCase()})`}
                  </span>
                </div>

                {cameraError && (
                  <div className="absolute inset-x-3 top-3 p-2 rounded-xl bg-amber-950/80 border border-amber-500/50 text-[11px] text-amber-200 text-center">
                    {cameraError}
                  </div>
                )}
              </div>

              {/* REGISTRO DA PESSOA NO VÍDEO (SALVA DIRETO NO MENU) */}
              <div className="w-full max-w-[560px] my-3 p-3 rounded-2xl bg-neutral-900/90 border border-cyan-500/40 flex flex-col sm:flex-row items-center gap-2.5 shadow-md">
                <div className="flex items-center gap-1.5 text-xs font-black text-cyan-300 shrink-0">
                  <User className="w-4 h-4 text-amber-400" />
                  <span>Pessoa a Registrar:</span>
                </div>
                <input
                  type="text"
                  value={personName}
                  onChange={(e) => setPersonName(e.target.value)}
                  placeholder="Nome da pessoa a gravar (ex: Carlos Mendes, Visitante)..."
                  className="flex-1 w-full bg-neutral-950 border border-neutral-700 focus:border-cyan-400 rounded-xl px-3 py-1.5 text-xs text-white placeholder-neutral-500 outline-none"
                />
                <span className="text-[10px] text-emerald-300 font-mono font-bold shrink-0 bg-emerald-500/20 px-2 py-0.5 rounded border border-emerald-500/40">
                  Salva no Menu
                </span>
              </div>

              {/* Shutter & Recording Controls Bar */}
              <div className="flex items-center justify-center gap-4 mt-1 w-full">
                
                {/* Take Photo Button */}
                <button
                  onClick={handleCapturePhoto}
                  className="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-black text-xs sm:text-sm flex items-center gap-2 shadow-xl shadow-amber-500/30 transition-transform hover:scale-105 active:scale-95"
                  title={`Capturar foto no modo ${cameraMode}`}
                >
                  <Camera className="w-5 h-5" />
                  <span>Tirar Foto ({cameraMode === 'normal' ? 'Normal' : 'Desenho'})</span>
                </button>

                {/* Record Video Button */}
                <button
                  onClick={handleToggleVideoRecording}
                  className={`px-5 py-3 rounded-2xl font-black text-xs sm:text-sm flex items-center gap-2 shadow-xl transition-all ${
                    isRecording
                      ? 'bg-red-600 hover:bg-red-500 text-white animate-pulse shadow-red-600/50'
                      : cameraMode === 'normal'
                      ? 'bg-cyan-500 hover:bg-cyan-400 text-black shadow-cyan-500/30'
                      : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-purple-600/30'
                  }`}
                  title={isRecording ? 'Parar gravação' : `Gravar vídeo no modo ${cameraMode}`}
                >
                  {isRecording ? (
                    <>
                      <StopCircle className="w-5 h-5" />
                      <span>Parar ({formatSeconds(recordingSeconds)})</span>
                    </>
                  ) : (
                    <>
                      <Video className="w-5 h-5" />
                      <span>Gravar Vídeo ({cameraMode === 'normal' ? 'Normal' : 'Desenho'})</span>
                    </>
                  )}
                </button>
              </div>

            </div>

            {/* Controls & Filter Selector (Cols 5) */}
            <div className="lg:col-span-5 space-y-4">
              
              <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800 space-y-3">
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <Palette className="w-4 h-4 text-cyan-400" />
                  Escolha o Efeito de Desenho:
                </h3>

                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'cartoon' as const, label: '🎨 Desenho Animado', desc: 'Cores vivas com contornos pretos' },
                    { id: 'sketch' as const, label: '✏️ Esboço a Lápis', desc: 'Traço preto e branco de croqui' },
                    { id: 'comic' as const, label: '💥 Quadrinhos Pop Art', desc: 'Estilo HQ de gibi' },
                    { id: 'neon' as const, label: '🌈 Neon Futurista', desc: 'Linhas brilhantes cyberpunk' },
                    { id: 'original' as const, label: '📷 Câmera Original', desc: 'Sem filtro artístico' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setActiveFilter(f.id)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        activeFilter === f.id
                          ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-md'
                          : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                      }`}
                    >
                      <p className="text-xs font-black">{f.label}</p>
                      <p className="text-[10px] text-neutral-400 mt-0.5">{f.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Adjusters (Outline Intensity / Color levels) */}
              {activeFilter !== 'original' && (
                <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-neutral-300 flex items-center gap-1.5">
                      <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                      Espessura do Traço de Contorno
                    </span>
                    <span className="font-mono text-cyan-400">{outlineIntensity}</span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={65}
                    value={outlineIntensity}
                    onChange={(e) => setOutlineIntensity(Number(e.target.value))}
                    className="w-full accent-cyan-400"
                  />

                  {activeFilter === 'cartoon' && (
                    <div className="space-y-1.5 pt-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-neutral-300">Níveis de Cores da Pintura</span>
                        <span className="font-mono text-amber-400">{colorLevels} níveis</span>
                      </div>
                      <input
                        type="range"
                        min={3}
                        max={10}
                        value={colorLevels}
                        onChange={(e) => setColorLevels(Number(e.target.value))}
                        className="w-full accent-amber-400"
                      />
                    </div>
                  )}
                </div>
              )}

              <div className="p-3.5 rounded-2xl bg-neutral-900/60 border border-neutral-800 flex items-center gap-3 text-xs text-neutral-300">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>
                  O processamento dos filtros de desenho é executado <strong>100% no seu dispositivo</strong> em tempo real com alta fidelidade de imagem.
                </span>
              </div>

            </div>

          </div>

          {/* Social Gallery: Captured Photos & Videos for Friends to Like */}
          <div className="pt-4 border-t border-neutral-800 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-white flex items-center gap-2">
                  <Heart className="w-4 h-4 text-red-500 fill-red-500" />
                  Galeria de Fotos e Vídeos de Desenho (Para os Amigos Curtirem)
                </h3>
                <p className="text-xs text-neutral-400">
                  Suas capturas salvas • Baixe para postar no Instagram, Facebook ou WhatsApp!
                </p>
              </div>

              <span className="text-xs font-mono text-neutral-400">
                {capturedGallery.length} {capturedGallery.length === 1 ? 'item' : 'itens'} salvos
              </span>
            </div>

            {capturedGallery.length === 0 ? (
              <div className="py-8 text-center bg-neutral-900/40 rounded-2xl border border-neutral-800 text-neutral-500 text-xs">
                Nenhuma foto ou vídeo gravado ainda. Clique em <strong>"Tirar Foto em Desenho"</strong> ou <strong>"Gravar Vídeo"</strong> acima!
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {capturedGallery.map((item) => (
                  <div
                    key={item.id}
                    className="group relative rounded-2xl overflow-hidden border border-neutral-800 bg-neutral-900 flex flex-col"
                  >
                    <div className="relative aspect-video bg-black overflow-hidden">
                      {item.type === 'photo' ? (
                        <img src={item.url} alt="Desenho" className="w-full h-full object-cover" />
                      ) : (
                        <video src={item.url} controls className="w-full h-full object-cover" />
                      )}

                      <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-black/80 text-[10px] font-mono text-cyan-300 font-bold uppercase">
                        {item.type === 'photo' ? 'FOTO' : 'VÍDEO'} • {item.filterUsed}
                      </span>
                    </div>

                    <div className="p-2.5 flex flex-col gap-1.5 text-xs bg-neutral-950">
                      {/* Person Name & Mode Badge */}
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-white text-[11px] truncate flex items-center gap-1" title={item.personName}>
                          <User className="w-3 h-3 text-cyan-400 shrink-0" />
                          {item.personName || 'Pessoa Registrada'}
                        </span>
                        <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                          item.mode === 'normal'
                            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}>
                          {item.mode === 'normal' ? 'Normal' : 'Desenho'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-1 pt-1 border-t border-neutral-900">
                        {/* Like button */}
                        <button
                          onClick={() => handleLikeItem(item.id)}
                          className="flex items-center gap-1 text-red-400 hover:text-red-300 font-bold text-[11px]"
                          title="Curtir"
                        >
                          <Heart className="w-3.5 h-3.5 fill-red-500 text-red-500" />
                          <span>{item.likes}</span>
                        </button>

                        {/* Download & Delete */}
                        <div className="flex items-center gap-1.5">
                          <a
                            href={item.url}
                            download={`jhon_perck_${(item.personName || 'pessoa').replace(/\s+/g, '_')}_${item.id}.${item.type === 'photo' ? 'png' : 'webm'}`}
                            className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white text-[11px]"
                            title="Baixar para compartilhar"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </a>

                          <button
                            onClick={() => handleDeleteItem(item.id)}
                            className="p-1.5 rounded-lg text-neutral-500 hover:text-red-400"
                            title="Excluir"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-3 sm:p-4 bg-neutral-900/95 border-t border-neutral-800 flex items-center justify-between gap-3 text-xs flex-wrap">
          <span className="text-neutral-400 flex items-center gap-1.5 text-xs">
            <Sparkles className="w-4 h-4 text-amber-400" />
            Integrado ao <strong>Jhon Perck</strong> • Diga no microfone: <em>"Jhon, fecha a câmera"</em>
          </span>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-black text-xs sm:text-sm flex items-center gap-2 shadow-md shadow-red-950 transition-all hover:scale-102 active:scale-95"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar à Tela Principal (Fechar Câmera)</span>
          </button>
        </div>

      </div>
    </div>,
    document.body
  );
};
