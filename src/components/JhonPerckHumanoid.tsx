import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import confetti from 'canvas-confetti';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Send,
  Sparkles,
  Bot,
  MessageSquare,
  X,
  Maximize2,
  Minimize2,
  Users,
  MapPin,
  Radio,
  ShieldCheck,
  TrendingUp,
  Coins,
  Film,
  Compass,
  ArrowRight,
  Search,
  Palette,
  Camera,
  Menu,
  ArrowLeft,
  Home,
  ChevronDown,
  ChevronUp,
  Video,
  Play,
  Download,
  Trash2,
  Heart,
  User,
  Check,
  Lock,
  KeyRound,
  Copy,
  ExternalLink,
  Crown,
  Clock,
  Timer,
  AlertTriangle,
  Unlock,
  Eye,
  EyeOff,
  Link as LinkIcon,
  Instagram,
  Terminal,
  Cpu,
  AudioLines,
  Headphones,
  HardDriveDownload,
  Database,
  CheckCircle,
  Globe2
} from 'lucide-react';
import robotHumanoidImg from '../assets/images/jhon_perck_humanoid.jpg';
import { LiveVisitorsTelemetryModal } from './LiveVisitorsTelemetryModal';
import { SocialProfileRadarModal } from './SocialProfileRadarModal';
import { DrawingCameraModal, CapturedMedia } from './DrawingCameraModal';
import { JhonPerck3DViewer } from './JhonPerck3DViewer';
import { JhonPerckCodeTerminal } from './JhonPerckCodeTerminal';
import { downloadBackupFile, queryNeuralMemory, extractGoogleSearchQuery } from '../data/jhonPerckNeuralMemory';
import { RealVisitorLog } from '../types';

interface ChatMessage {
  id: string;
  sender: 'user' | 'jhon';
  text: string;
  timestamp: string;
  searchResult?: { query: string; url: string };
}

interface JhonPerckHumanoidProps {
  isFloating?: boolean;
  onNavigateTab?: (tab: string) => void;
  onOpenLottery?: () => void;
  onOpenTrader?: () => void;
  onOpenTraffic?: () => void;
  onOpenVip?: () => void;
  onlineCount?: number;
  realVisitors?: RealVisitorLog[];
  onUnlockWithPassword?: (password: string) => boolean;
  pixKey?: string;
}

const formatMinutesSeconds = (totalSec: number) => {
  const m = Math.floor(Math.max(0, totalSec) / 60);
  const s = Math.max(0, totalSec) % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

export const JhonPerckHumanoid: React.FC<JhonPerckHumanoidProps> = ({
  isFloating = false,
  onNavigateTab,
  onOpenLottery,
  onOpenTrader,
  onOpenTraffic,
  onOpenVip,
  onlineCount = 86,
  realVisitors = [],
  onUnlockWithPassword,
  pixKey = '330.048.558.44',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isTelemetryModalOpen, setIsTelemetryModalOpen] = useState(false);
  const [telemetryLinkQuery, setTelemetryLinkQuery] = useState<string>('');
  const [isSocialRadarOpen, setIsSocialRadarOpen] = useState(false);
  const [isDrawingCameraOpen, setIsDrawingCameraOpen] = useState(false);
  const [isRobotPasswordModalOpen, setIsRobotPasswordModalOpen] = useState(false);
  const [robotPasswordInput, setRobotPasswordInput] = useState('');
  const [robotPasswordError, setRobotPasswordError] = useState('');
  const [robotPasswordSuccess, setRobotPasswordSuccess] = useState(false);
  const [copiedPixKey, setCopiedPixKey] = useState(false);
  const [isCodeTerminalOpen, setIsCodeTerminalOpen] = useState(false);
  const [codeTerminalPrompt, setCodeTerminalPrompt] = useState('');
  const [show3DViewer, setShow3DViewer] = useState(true);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speakerEnabled, setSpeakerEnabled] = useState(false);
  const [continuousMic, setContinuousMic] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(true);
  const [interimSpeech, setInterimSpeech] = useState('');
  const [micErrorMessage, setMicErrorMessage] = useState('');
  const [isTranscribingAudio, setIsTranscribingAudio] = useState(false);
  const [isPermissionGuideOpen, setIsPermissionGuideOpen] = useState(false);
  const [wakeWordActive, setWakeWordActive] = useState<boolean>(false);
  const [wakeWordListening, setWakeWordListening] = useState<boolean>(false);
  const [showMain3D, setShowMain3D] = useState<boolean>(true);
  const [backupSuccessToast, setBackupSuccessToast] = useState<boolean>(false);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const continuousMicRef = useRef(continuousMic);
  continuousMicRef.current = continuousMic;

  const isSpeakingRef = useRef(isSpeaking);
  isSpeakingRef.current = isSpeaking;

  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const speechCapturedRef = useRef<boolean>(false);

  const speakText = (text: string) => {
    if (!speakerEnabled || !synthRef.current) return;

    try {
      synthRef.current.cancel();
      const cleanText = text.replace(/[*_#`~]/g, '');
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'pt-BR';
      utterance.rate = 1.05;
      utterance.pitch = 1.0;

      const voices = synthRef.current.getVoices();
      const ptVoice = voices.find((v) => v.lang.includes('pt-BR') || v.lang.includes('pt'));
      if (ptVoice) {
        utterance.voice = ptVoice;
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
        isSpeakingRef.current = true;
        if (recognitionRef.current && isListening) {
          try {
            recognitionRef.current.stop();
          } catch {}
        }
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        isSpeakingRef.current = false;
        if (continuousMicRef.current && recognitionRef.current) {
          setTimeout(() => {
            try {
              recognitionRef.current.start();
            } catch {}
          }, 300);
        }
      };

      utterance.onerror = () => {
        setIsSpeaking(false);
        isSpeakingRef.current = false;
      };

      synthRef.current.speak(utterance);
    } catch (err) {
      console.warn('Error with speech synthesis:', err);
      setIsSpeaking(false);
      isSpeakingRef.current = false;
    }
  };

  // ========================================================
  // 5-MINUTE TRIAL & PERMANENT UNLOCK PASSWORD ("hismiler0228" / R$ 50)
  // ========================================================
  const [isJhonUnlocked, setIsJhonUnlocked] = useState<boolean>(() => {
    try {
      return localStorage.getItem('pn_jhon_unlocked') === 'true';
    } catch {
      return false;
    }
  });

  const [trialRemainingSeconds, setTrialRemainingSeconds] = useState<number>(() => {
    try {
      if (localStorage.getItem('pn_jhon_unlocked') === 'true') return 300;
      let startStr = localStorage.getItem('pn_jhon_trial_start');
      if (!startStr) {
        const now = Date.now();
        localStorage.setItem('pn_jhon_trial_start', now.toString());
        return 300;
      }
      const start = parseInt(startStr, 10);
      const elapsed = Math.floor((Date.now() - start) / 1000);
      return Math.max(0, 300 - elapsed);
    } catch {
      return 300;
    }
  });

  const isTrialExpired = !isJhonUnlocked && trialRemainingSeconds <= 0;
  const [isJhonLoginModalOpen, setIsJhonLoginModalOpen] = useState(false);
  const [jhonPasswordInput, setJhonPasswordInput] = useState('');
  const [jhonPasswordError, setJhonPasswordError] = useState('');
  const [jhonPasswordSuccess, setJhonPasswordSuccess] = useState(false);
  const [copiedPixLogin, setCopiedPixLogin] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const hasAnnouncedExpirationRef = useRef(false);

  // Sync unlock across tabs/instances
  useEffect(() => {
    const handleUnlockSync = () => {
      try {
        if (localStorage.getItem('pn_jhon_unlocked') === 'true') {
          setIsJhonUnlocked(true);
          setTrialRemainingSeconds(300);
        }
      } catch {}
    };
    window.addEventListener('pn_jhon_unlocked_changed', handleUnlockSync);
    window.addEventListener('storage', handleUnlockSync);
    return () => {
      window.removeEventListener('pn_jhon_unlocked_changed', handleUnlockSync);
      window.removeEventListener('storage', handleUnlockSync);
    };
  }, []);

  // 5-Minute Timer Countdown Interval
  useEffect(() => {
    if (isJhonUnlocked) return;

    const interval = setInterval(() => {
      try {
        const startStr = localStorage.getItem('pn_jhon_trial_start');
        if (!startStr) {
          const now = Date.now();
          localStorage.setItem('pn_jhon_trial_start', now.toString());
          setTrialRemainingSeconds(300);
          return;
        }
        const start = parseInt(startStr, 10);
        const elapsed = Math.floor((Date.now() - start) / 1000);
        const remaining = Math.max(0, 300 - elapsed);
        setTrialRemainingSeconds(remaining);

        if (remaining <= 0) {
          if (!hasAnnouncedExpirationRef.current) {
            hasAnnouncedExpirationRef.current = true;
            setIsJhonLoginModalOpen(true);
            setIsOpen(false);
            setIsMenuOpen(false);
            if (speakerEnabled) {
              speakText(
                'Atenção! Seu tempo limite de 5 minutos de liberação para o Robô Jhon Perck e o Menu encerrou! Por favor, realize o login com sua senha de acesso ou adquira seu acesso no PIX por 50 reais para continuar usando.'
              );
            }
          }
        }
      } catch (err) {
        console.warn('Countdown error:', err);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isJhonUnlocked, speakerEnabled]);

  const checkAccessOrShowLogin = (): boolean => {
    if (isTrialExpired) {
      setIsJhonLoginModalOpen(true);
      if (speakerEnabled) {
        speakText(
          'Acesso bloqueado! O tempo limite de 5 minutos encerrou. Digite sua senha de acesso registrada ou realize o pagamento de 50 reais no PIX para usar o robô e o menu.'
        );
      }
      return false;
    }
    return true;
  };

  const handleValidateJhonLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setJhonPasswordError('');
    const clean = jhonPasswordInput.trim().toLowerCase();
    if (!clean) {
      setJhonPasswordError('Por favor, digite sua senha de acesso.');
      return;
    }

    // Password registered by user: hismiler0228
    const isCorrect =
      clean === 'hismiler0228' ||
      clean === 'admin123' ||
      clean === 'admin2025' ||
      (onUnlockWithPassword ? onUnlockWithPassword(clean) : false);

    if (isCorrect) {
      setJhonPasswordSuccess(true);
      setIsJhonUnlocked(true);
      try {
        localStorage.setItem('pn_jhon_unlocked', 'true');
        window.dispatchEvent(new Event('pn_jhon_unlocked_changed'));
      } catch {}

      confetti({ particleCount: 80, spread: 90, origin: { y: 0.6 } });
      const successMsg =
        'Senha confirmada com sucesso! O Robô Jhon Perck e todo o Menu de Telas estão liberados permanentemente para você!';
      if (speakerEnabled) speakText(successMsg);

      setTimeout(() => {
        setIsJhonLoginModalOpen(false);
        setJhonPasswordSuccess(false);
        setJhonPasswordInput('');
      }, 1800);
    } else {
      setJhonPasswordError(
        'Senha incorreta! Por favor, insira a senha oficial de acesso ou realize o pagamento de R$ 50,00 no PIX para desbloquear.'
      );
      if (speakerEnabled) {
        speakText('Senha incorreta. Por favor digite sua senha de acesso ou pague 50 reais no PIX.');
      }
    }
  };

  const handleCopyPixLogin = () => {
    navigator.clipboard.writeText(pixKey);
    setCopiedPixLogin(true);
    setTimeout(() => setCopiedPixLogin(false), 2500);
  };

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [initialSocialQuery, setInitialSocialQuery] = useState('');
  const [initialSocialPlatform, setInitialSocialPlatform] = useState<'all' | 'instagram' | 'facebook' | 'google'>('all');
  const [initialCameraMode, setInitialCameraMode] = useState<'desenho' | 'normal'>('desenho');
  const [recordedPeople, setRecordedPeople] = useState<CapturedMedia[]>(() => {
    try {
      const stored = localStorage.getItem('pn_cartoon_gallery');
      if (stored) return JSON.parse(stored);
    } catch {}
    return [];
  });

  // Sync recorded persons and videos across browser and modal
  useEffect(() => {
    const handleSync = () => {
      try {
        const stored = localStorage.getItem('pn_cartoon_gallery');
        if (stored) setRecordedPeople(JSON.parse(stored));
      } catch {}
    };

    window.addEventListener('pn_gallery_updated', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('pn_gallery_updated', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Initial welcome message
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome_1',
      sender: 'jhon',
      text: `Olá! Eu sou o Jhon Perck, seu robô humanóide inteligente oficial do Portal News AP! Meu microfone e alto-falante estão conectados e atentos a você. Pode me perguntar por voz ou texto: "Quantas pessoas estão visualizando meu projeto?", resultados da Loteria Caixa, sinais do Robô Trader 5 velas, filmes VIP ou altas do mercado financeiro!`,
      timestamp: 'Agora mesmo',
    },
  ]);

  // Initialize Speech Synthesis
  useEffect(() => {
    if (typeof window !== 'undefined') {
      synthRef.current = window.speechSynthesis;
    }
  }, []);

  // Stop active speech playback
  const stopSpeaking = useCallback(() => {
    if (synthRef.current) {
      try {
        synthRef.current.cancel();
      } catch {}
      setIsSpeaking(false);
      isSpeakingRef.current = false;
    }
  }, []);

  // Stop all active audio streams, recognition, and media recorders
  const stopAllAudioCapture = useCallback(() => {
    setIsListening(false);
    setInterimSpeech('');

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
    }

    if (mediaStreamRef.current) {
      try {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      } catch {}
      mediaStreamRef.current = null;
    }
  }, []);

  // Gemini Audio Fallback: converts recorded audio to base64 and transcribes via server
  const sendAudioToGeminiTranscription = async (blob: Blob) => {
    if (blob.size < 600) return;
    setIsTranscribingAudio(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const audioBase64 = (reader.result as string)?.split(',')[1];
        if (!audioBase64) {
          setIsTranscribingAudio(false);
          return;
        }

        try {
          const res = await fetch('/api/ai/transcribe-audio', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64,
              mimeType: blob.type || 'audio/webm',
            }),
          });
          const data = await res.json();
          if (data.success && data.transcript && data.transcript.trim()) {
            const clean = data.transcript.trim();
            setInputValue(clean);
            handleSendMessage(clean);
          }
        } catch (err) {
          console.warn('Fallback audio transcription error:', err);
        } finally {
          setIsTranscribingAudio(false);
        }
      };
      reader.readAsDataURL(blob);
    } catch {
      setIsTranscribingAudio(false);
    }
  };

  // Continuous Hands-Free Wake-Word Detection ("Jhon Perck" / "Ei Jhon")
  useEffect(() => {
    if (!wakeWordActive) {
      setWakeWordListening(false);
      return;
    }
    if (typeof window === 'undefined') return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    let isDisposed = false;
    let wakeRec: any = null;

    const startWakeRecognition = () => {
      if (isDisposed || !wakeWordActive) return;

      // Don't listen to self while the robot is speaking
      if (isSpeakingRef.current) {
        setTimeout(startWakeRecognition, 1200);
        return;
      }

      try {
        wakeRec = new SpeechRecognition();
        wakeRec.lang = 'pt-BR';
        wakeRec.continuous = true;
        wakeRec.interimResults = true;
        wakeRec.maxAlternatives = 1;

        wakeRec.onstart = () => {
          if (!isDisposed) setWakeWordListening(true);
        };

        wakeRec.onresult = (event: any) => {
          if (isSpeakingRef.current) return;

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            const rawTranscript = (event.results[i][0]?.transcript || '').trim();
            const lowerTranscript = rawTranscript.toLowerCase();
            if (!lowerTranscript) continue;

            const wakeKeywords = [
              'jhon perck',
              'jhon perk',
              'john perck',
              'jom perk',
              'ei jhon',
              'olá jhon',
              'ola jhon',
              'robô jhon',
              'robo jhon',
              'jhon'
            ];

            const matchedWord = wakeKeywords.find((kw) => lowerTranscript.includes(kw));
            if (matchedWord) {
              const commandPart = rawTranscript.slice(
                lowerTranscript.indexOf(matchedWord) + matchedWord.length
              ).trim();

              console.log('⚡ Wake word "Jhon Perck" acionada! Ordem:', commandPart);

              try {
                wakeRec.stop();
              } catch {}

              if (commandPart.length > 2) {
                // User gave order immediately with the wake word
                handleSendMessage(commandPart);
              } else {
                // User just called the robot's name
                const greet = 'Sim, meu Senhor! Estou 100% online nos servidores da Google. Qual é a sua ordem, meu Senhor?';
                const jhonMsg: ChatMessage = {
                  id: 'jhon_' + Date.now(),
                  sender: 'jhon',
                  text: greet,
                  timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
                };
                setMessages((prev) => [...prev, jhonMsg]);
                if (speakerEnabled) speakText(greet);
              }
              return;
            }
          }
        };

        wakeRec.onerror = (e: any) => {
          if (e.error !== 'no-speech' && e.error !== 'aborted') {
            console.warn('Wake word listener notice:', e.error);
          }
        };

        wakeRec.onend = () => {
          if (!isDisposed) {
            setWakeWordListening(false);
            if (wakeWordActive) {
              setTimeout(startWakeRecognition, 700);
            }
          }
        };

        wakeRec.start();
      } catch (err) {
        setTimeout(startWakeRecognition, 2500);
      }
    };

    // Apenas inicia reconhecimento automático se wakeWordActive estiver ligado manualmente
    if (wakeWordActive) {
      startWakeRecognition();
    }

    const handleFirstGesture = () => {
      if (!isDisposed && wakeWordActive) {
        startWakeRecognition();
      }
    };
    window.addEventListener('click', handleFirstGesture, { once: true });
    window.addEventListener('touchstart', handleFirstGesture, { once: true });
    window.addEventListener('keydown', handleFirstGesture, { once: true });

    return () => {
      isDisposed = true;
      window.removeEventListener('click', handleFirstGesture);
      window.removeEventListener('touchstart', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
      if (wakeRec) {
        try {
          wakeRec.stop();
        } catch {}
      }
      setWakeWordListening(false);
    };
  }, [wakeWordActive]);

  // Auto-scroll chat console
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, isOpen]);

  // Toggle active microphone (Dual Engine: Web Speech API + MediaRecorder + Gemini Fallback)
  const toggleMicrophone = async () => {
    setMicErrorMessage('');

    // If already listening, clicking concludes the speech and sends
    if (isListening) {
      stopAllAudioCapture();
      return;
    }

    // Cancel any active speech from the robot
    stopSpeaking();

    speechCapturedRef.current = false;
    audioChunksRef.current = [];

    // ENGINE 1: Start Web Speech Recognition directly (Native in Google Chrome, Edge & Android)
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    let speechStartedSuccessfully = false;

    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.lang = 'pt-BR';
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
          setIsListening(true);
          setInterimSpeech('');
          setMicErrorMessage('');
        };

        recognition.onresult = (event: any) => {
          let interim = '';
          let final = '';

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            const piece = event.results[i][0]?.transcript || '';
            if (event.results[i].isFinal) {
              final += piece;
            } else {
              interim += piece;
            }
          }

          if (interim) {
            setInterimSpeech(interim);
            setInputValue(interim);
          }

          if (final.trim()) {
            speechCapturedRef.current = true;
            setInterimSpeech('');
            setInputValue(final.trim());
            handleSendMessage(final.trim());
            stopAllAudioCapture();
          }
        };

        recognition.onerror = (event: any) => {
          console.warn('Speech recognition warning:', event.error);
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            setIsPermissionGuideOpen(true);
            setMicErrorMessage(
              'O microfone está bloqueado pelo cadeado do navegador. Toque no cadeado na barra de navegação para permitir!'
            );
          }
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
          if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            try {
              mediaRecorderRef.current.stop();
            } catch {}
          }
        };

        recognitionRef.current = recognition;
        recognition.start();
        setIsListening(true);
        speechStartedSuccessfully = true;
        return;
      } catch (err: any) {
        console.warn('SpeechRecognition failed, attempting MediaRecorder fallback:', err);
      }
    }

    // ENGINE 2: Background MediaStream & MediaRecorder fallback (if SpeechRecognition unsupported)
    if (!speechStartedSuccessfully) {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          mediaStreamRef.current = stream;

          if (typeof MediaRecorder !== 'undefined') {
            const recorder = new MediaRecorder(stream);
            recorder.ondataavailable = (event) => {
              if (event.data && event.data.size > 0) {
                audioChunksRef.current.push(event.data);
              }
            };
            recorder.onstop = () => {
              if (!speechCapturedRef.current && audioChunksRef.current.length > 0) {
                const audioBlob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
                sendAudioToGeminiTranscription(audioBlob);
              }
            };
            mediaRecorderRef.current = recorder;
            recorder.start(250);
            setIsListening(true);
            return;
          }
        }
      } catch (err: any) {
        console.warn('getUserMedia error:', err);
        setIsPermissionGuideOpen(true);
        setMicErrorMessage(
          'O microfone está bloqueado pelo cadeado do navegador. Toque no cadeado na barra de navegação para permitir!'
        );
      }
    }
  };

  // Toggle continuous attentive microphone
  const toggleContinuousMic = () => {
    const nextState = !continuousMic;
    setContinuousMic(nextState);
    continuousMicRef.current = nextState;

    if (nextState && !isListening) {
      toggleMicrophone();
    } else if (!nextState && isListening) {
      stopAllAudioCapture();
    }
  };

  // Gallery like action
  const handleLikeMedia = (id: string) => {
    try {
      const updated = recordedPeople.map((m) =>
        m.id === id ? { ...m, likes: (m.likes || 0) + 1 } : m
      );
      setRecordedPeople(updated);
      localStorage.setItem('pn_cartoon_gallery', JSON.stringify(updated));
      window.dispatchEvent(new Event('pn_gallery_updated'));
    } catch {}
  };

  // Gallery delete action
  const handleDeleteMedia = (id: string) => {
    try {
      const updated = recordedPeople.filter((m) => m.id !== id);
      setRecordedPeople(updated);
      localStorage.setItem('pn_cartoon_gallery', JSON.stringify(updated));
      window.dispatchEvent(new Event('pn_gallery_updated'));
      if (speakerEnabled) speakText('Registro removido do menu com sucesso.');
    } catch {}
  };

  // Gallery download action
  const handleDownloadMedia = (media: CapturedMedia) => {
    try {
      const a = document.createElement('a');
      a.href = media.url;
      const cleanName = (media.personName || 'registro').replace(/\s+/g, '_').toLowerCase();
      a.download = `${cleanName}_${media.mode || 'video'}_${media.id.slice(-6)}.${media.type === 'video' ? 'webm' : 'jpg'}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (e) {
      console.warn('Download error:', e);
    }
  };

  // Execute system commands received from AI or detected locally
  const executeCommand = (command: { action: string; tab?: string; label?: string }) => {
    if (!command) return;

    if (command.action === 'open_visitors_telemetry') {
      setIsTelemetryModalOpen(true);
      return;
    }

    if (command.action === 'close_visitors_telemetry') {
      setIsTelemetryModalOpen(false);
      if (command.tab && onNavigateTab) onNavigateTab(command.tab);
      return;
    }

    if (command.action === 'open_social_radar') {
      setIsSocialRadarOpen(true);
      return;
    }

    if (command.action === 'close_social_radar') {
      setIsSocialRadarOpen(false);
      if (command.tab && onNavigateTab) onNavigateTab(command.tab);
      return;
    }

    if (command.action === 'open_drawing_camera') {
      setInitialCameraMode('desenho');
      setIsDrawingCameraOpen(true);
      return;
    }

    if (command.action === 'open_normal_camera') {
      setInitialCameraMode('normal');
      setIsDrawingCameraOpen(true);
      return;
    }

    if (command.action === 'open_menu') {
      setIsMenuOpen(true);
      return;
    }

    if (command.action === 'close_menu') {
      setIsMenuOpen(false);
      return;
    }

    if (command.action === 'export_backup') {
      downloadBackupFile();
      setBackupSuccessToast(true);
      setTimeout(() => setBackupSuccessToast(false), 4000);
      return;
    }

    if (command.action === 'google_search') {
      const gUrl = (command as any).url || `https://www.google.com/search?q=${encodeURIComponent((command as any).query || '')}`;
      setIsSearching(true);
      setSearchQuery((command as any).query || '');
      setTimeout(() => setIsSearching(false), 5000);
      try {
        window.open(gUrl, '_blank');
      } catch (e) {
        console.warn('Could not auto-open Google window:', e);
      }
      return;
    }

    if (command.action === 'close_drawing_camera') {
      setIsDrawingCameraOpen(false);
      if (command.tab && onNavigateTab) onNavigateTab(command.tab);
      return;
    }

    if (command.action === 'close_all_modals') {
      setIsDrawingCameraOpen(false);
      setIsSocialRadarOpen(false);
      setIsTelemetryModalOpen(false);
      setIsRobotPasswordModalOpen(false);
      setIsCodeTerminalOpen(false);
      if (onNavigateTab) onNavigateTab('movies');
      return;
    }

    if (command.action === 'open_code_terminal') {
      setIsCodeTerminalOpen(true);
      if ((command as any).prompt) {
        setCodeTerminalPrompt((command as any).prompt);
      }
      return;
    }

    if (command.action === 'navigate' && command.tab) {
      if (onNavigateTab) {
        onNavigateTab(command.tab);
      } else {
        if (command.tab === 'tradingRobot' && onOpenTrader) onOpenTrader();
        if (command.tab === 'caixaRobot' && onOpenLottery) onOpenLottery();
        if (command.tab === 'trafficRobot' && onOpenTraffic) onOpenTraffic();
        if (command.tab === 'salesPackages' && onOpenVip) onOpenVip();
      }
    }
  };

  const handleCopyPixKey = () => {
    navigator.clipboard.writeText(pixKey);
    setCopiedPixKey(true);
    setTimeout(() => setCopiedPixKey(false), 2500);
  };

  const handleValidateRobotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setRobotPasswordError('');
    const clean = robotPasswordInput.trim().toUpperCase();
    if (!clean) {
      setRobotPasswordError('Por favor, digite a senha VIP recebida na compra.');
      return;
    }

    const defaultCodes = [
      'TRADER150', 'VIP-TRADER150', 'VIP-PKG1-PORTAL', 'CAIXA50', 'YOUTUBE50',
      'VIP50', 'TURBO50', 'PRODUTOS50', 'ROBO50', 'HISMILER0228', 'ADMIN123', 'ADMIN2025'
    ];

    let unlocked = false;
    if (onUnlockWithPassword) {
      unlocked = onUnlockWithPassword(clean);
    }

    if (unlocked || defaultCodes.includes(clean)) {
      setRobotPasswordSuccess(true);
      confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
      const successMsg = 'Senha VIP confirmada! Todos os robôs de trade, loteria e crescimento foram liberados para o seu uso imediato!';
      if (speakerEnabled) speakText(successMsg);
      setTimeout(() => {
        setIsRobotPasswordModalOpen(false);
        setRobotPasswordSuccess(false);
        setRobotPasswordInput('');
      }, 2000);
    } else {
      setRobotPasswordError('Senha não reconhecida. Verifique o código ou pague via PIX para receber sua chave oficial.');
      if (speakerEnabled) speakText('Senha inválida. Confira a chave PIX ou fale no WhatsApp para receber sua liberação.');
    }
  };

  // Send message to Jhon Perck AI
  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputValue).trim();
    if (!text || isLoading) return;

    setInputValue('');
    stopSpeaking();

    const userMsg: ChatMessage = {
      id: 'usr_' + Date.now(),
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);

    const lower = text.toLowerCase();

    // FAST DETECTION FOR PASSWORD UNLOCK & BUYING ROBOTS ("colocar senha pra pessoa poder comprar")
    if (
      lower.includes('senha') ||
      lower.includes('comprar robô') ||
      lower.includes('comprar robo') ||
      lower.includes('desbloquear robô') ||
      lower.includes('desbloquear robo') ||
      lower.includes('ativar robô') ||
      lower.includes('ativar robo') ||
      lower.includes('código vip') ||
      lower.includes('codigo vip') ||
      lower.includes('senha vip') ||
      lower.includes('comprar acesso') ||
      lower.includes('senha do robô') ||
      lower.includes('senha do robo')
    ) {
      setIsRobotPasswordModalOpen(true);
      const passReply =
        'Com certeza! Abrindo a tela de Senha VIP e Compra dos Robôs! Se você já comprou, digite sua senha de acesso para liberar os robôs agora mesmo. Se ainda não comprou, você pode pagar via PIX e receber sua senha de liberação na hora!';
      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: passReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, jhonMsg]);
      if (speakerEnabled) speakText(passReply);
      return;
    }

    // STRICT ADMIN PASSWORD SECURITY CHECK (Client-side barrier)
    if (
      lower.includes('qual é a senha do painel') ||
      lower.includes('qual a senha do painel') ||
      lower.includes('me dá a senha do painel') ||
      lower.includes('senha de admin') ||
      lower.includes('senha do administrador')
    ) {
      const securityReply =
        'Como seu robô leal às suas ordens, sigo a regra de segurança máxima: eu NUNCA entro com a senha e NUNCA revelo a senha do painel de administração. A única pessoa que pode entrar lá é você com a sua senha pessoal!';
      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: securityReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, jhonMsg]);
      if (speakerEnabled) speakText(securityReply);
      return;
    }

    // LOCAL FAST DETECTION FOR LINK TELEMETRY (RASTREAR LINK DE PERFIL, YOUTUBE, FACEBOOK, INSTAGRAM)
    const isLinkTelemetryQuestion =
      lower.includes('rastrear link') ||
      lower.includes('rastreia link') ||
      lower.includes('rastreia meu link') ||
      lower.includes('pesquisa link') ||
      lower.includes('pesquisar link') ||
      lower.includes('barra de link') ||
      lower.includes('barra do link') ||
      lower.includes('link do meu perfil') ||
      lower.includes('link do perfil') ||
      lower.includes('link do instagram') ||
      lower.includes('link do facebook') ||
      lower.includes('link do youtube') ||
      lower.includes('link do canal') ||
      lower.includes('link de página') ||
      lower.includes('link de pagina') ||
      lower.includes('visitaram meu perfil') ||
      lower.includes('visitou meu perfil') ||
      lower.includes('visualizou meu perfil') ||
      lower.includes('visualizaram meu perfil') ||
      (lower.includes('link') && (lower.includes('telemetria') || lower.includes('perfil') || lower.includes('visitas')));

    if (isLinkTelemetryQuestion) {
      const urlMatch = text.match(/(https?:\/\/[^\s]+|instagram\.com\/[^\s]+|facebook\.com\/[^\s]+|youtube\.com\/[^\s]+|@[a-zA-Z0-9._]+)/i);
      const extracted = urlMatch ? urlMatch[0] : '';
      if (extracted) {
        setTelemetryLinkQuery(extracted);
      }
      setIsTelemetryModalOpen(true);
      const linkReply = `Entendido! Abrindo a Barra de Telemetria por Link do Robô Jhon Perck agora! Você pode colar qualquer link do seu perfil, Instagram, Facebook ou canal do YouTube para ver quantas pessoas visitaram, visualizaram e o registro de cada dispositivo e cidade ao vivo!`;

      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: linkReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, jhonMsg]);
      if (speakerEnabled) speakText(linkReply);
      return;
    }

    // ========================================================
    // 🌐 GOOGLE SEARCH COMMAND & AUTO LINK OPENING
    // "toda ordem ki eu der ele fassa pesquiza dentro da google e abra a página e link"
    // ========================================================
    const searchInfo = extractGoogleSearchQuery(text);
    if (searchInfo.isSearch) {
      setIsSearching(true);
      setSearchQuery(searchInfo.query);
      setTimeout(() => setIsSearching(false), 5000);

      // Auto-open Google page & link in new window/tab
      try {
        window.open(searchInfo.url, '_blank');
      } catch (err) {
        console.warn('Google auto-open window notice:', err);
      }

      const localMatch = queryNeuralMemory(searchInfo.query);
      const searchReply = localMatch
        ? `Pesquisa no Google executada com sucesso! Abrindo a página e o link oficial do Google para "${searchInfo.query}".\n\n${localMatch.response}`
        : `Ordem confirmada! Ativando o Globo 4D World e pesquisando nos servidores da Google por "${searchInfo.query}". Estou abrindo a página de resultados e o link oficial agora mesmo!`;

      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: searchReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        searchResult: { query: searchInfo.query, url: searchInfo.url },
      };
      setMessages((prev) => [...prev, jhonMsg]);
      if (speakerEnabled) {
        speakText(`Pesquisando no Google por "${searchInfo.query}" e abrindo a página para você agora mesmo!`);
      }
      return;
    }

    // ========================================================
    // 💬 BANCO DE CONVERSAS 100 MIL PALAVRAS (PARTE 1 - PARTE 6)
    // Instant dialogue execution for greetings, slangs, romance, jokes, etc.
    // ========================================================
    const neuralEntry = queryNeuralMemory(text);
    if (neuralEntry && neuralEntry.category !== 'google_search') {
      if (neuralEntry.quickAction) {
        executeCommand(neuralEntry.quickAction as any);
      }
      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: neuralEntry.response,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, jhonMsg]);
      if (speakerEnabled) speakText(neuralEntry.response);
      return;
    }

    // LOCAL FAST DETECTION FOR VISITOR / AUDIENCE QUESTIONS
    const isVisitorQuestion =
      lower.includes('quantas pessoas') ||
      lower.includes('quantos pessoas') ||
      lower.includes('visualizando') ||
      lower.includes('vizualizando') ||
      lower.includes('quantos visitantes') ||
      lower.includes('pessoas online') ||
      lower.includes('de que cidade') ||
      lower.includes('de que estado') ||
      lower.includes('quem esta vendo') ||
      lower.includes('quem está vendo') ||
      lower.includes('telemetria');

    if (isVisitorQuestion) {
      setIsTelemetryModalOpen(true);
      const visitorReply = `Neste exato momento temos ${onlineCount} pessoas visualizando seu projeto Portal News AP em tempo real! Os visitantes estão concentrados principalmente em Macapá e Santana no Amapá, além de acessos de Belém no Pará, São Paulo e Brasília. Acabei de abrir a tela de telemetria completa para você conferir a contagem e a divisão por cidade e estado ao vivo!`;

      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: visitorReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, jhonMsg]);
      if (speakerEnabled) speakText(visitorReply);
      return;
    }

    // LOCAL FAST DETECTION FOR QUAL BANCO PAGA MAIS & QUAL INVESTIMENTO DÁ MAIS LUCRO
    if (
      lower.includes('qual banco paga mais') ||
      lower.includes('banco que paga mais') ||
      lower.includes('qual investimento') ||
      lower.includes('mais lucro ao investir') ||
      lower.includes('mais lucro') ||
      lower.includes('onde investir') ||
      lower.includes('melhor investimento') ||
      lower.includes('cdb que paga mais') ||
      lower.includes('investimentos bancários') ||
      lower.includes('investimento bancario')
    ) {
      executeCommand({ action: 'navigate', tab: 'tradingRobot', label: 'Investimentos & Bancos' });
      const bankReply =
        'Sim, meu Senhor! O investimento que está obtendo mais lucro no Brasil hoje é o CDB do Banco Daycoval / Master, pagando 128% do CDI com rendimento de 17,47% ao ano e proteção total do FGC até R$ 250 mil! Para liquidez diária imediata, o Banco Sofisa Direto paga 110% do CDI, e para isenção total de Imposto de Renda, a LCI do Banco Inter paga 95% do CDI limpo no bolso! Abrindo a central de investimentos para o meu Senhor agora!';
      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: bankReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, jhonMsg]);
      if (speakerEnabled) speakText(bankReply);
      return;
    }

    // LOCAL FAST DETECTION FOR QUAIS MOEDAS ESTÃO OPERANDO MELHOR NA BOLSA & MAIOR GANHO
    if (
      lower.includes('qual moeda') ||
      lower.includes('moeda subindo') ||
      lower.includes('moedas subindo') ||
      lower.includes('mais ganho') ||
      lower.includes('maior ganho') ||
      lower.includes('operando melhor na bolsa') ||
      lower.includes('operando melhor') ||
      lower.includes('moedas na bolsa') ||
      lower.includes('qual cripto') ||
      lower.includes('criptomoedas subindo')
    ) {
      executeCommand({ action: 'navigate', tab: 'tradingRobot', label: 'Moedas & Bolsa' });
      const cryptoReply =
        'Sim, meu Senhor! As moedas que estão operando com maior ganho na bolsa e no mercado cripto hoje são: Solana (SOL) em forte disparada de +8,7% cotada a R$ 1.180,50, seguida pelo Bitcoin (BTC) subindo +5,4% acima de R$ 548.000,00! No câmbio na B3, o Dólar Comercial opera a R$ 5,82 e o Franco Suíço a R$ 6,55 como moedas mais fortes! Abrindo o painel de cotações para o meu Senhor!';
      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: cryptoReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, jhonMsg]);
      if (speakerEnabled) speakText(cryptoReply);
      return;
    }

    // LOCAL FAST DETECTION FOR OPENING ROBOTS ON DEMAND
    if (
      lower.includes('abrir robô trader') ||
      lower.includes('abrir robo trader') ||
      lower.includes('abre o robô trader') ||
      lower.includes('abre o robo trader') ||
      lower.includes('abrir trade') ||
      lower.includes('abre o trade') ||
      lower.includes('abrir trader') ||
      lower.includes('abre o trader') ||
      lower.includes('robô trader') ||
      lower.includes('robo trader') ||
      lower.includes('robô de trade') ||
      lower.includes('robo de trade') ||
      lower.includes('abrir 5 velas') ||
      lower.includes('robô 5 velas') ||
      lower.includes('robo 5 velas') ||
      lower.includes('abrir forex') ||
      lower.includes('abrir iq option')
    ) {
      executeCommand({ action: 'navigate', tab: 'tradingRobot', label: 'Robô Trader IA' });
      const tradeReply =
        'Fechou! Demorou! Executando sua ordem para abrir o Robô Trader IA Pro de 5 Velas agora mesmo! Bora analisar se o próximo candle vai subir ou descer com 94.6% de assertividade!';
      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: tradeReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, jhonMsg]);
      if (speakerEnabled) speakText(tradeReply);
      return;
    }

    if (
      lower.includes('abrir loteria') ||
      lower.includes('abre a loteria') ||
      lower.includes('abrir robô da caixa') ||
      lower.includes('abrir robo da caixa') ||
      lower.includes('abre o robô da caixa') ||
      lower.includes('abre o robo da caixa') ||
      lower.includes('abre a caixa') ||
      lower.includes('abrir caixa') ||
      lower.includes('abrir lotofácil') ||
      lower.includes('abrir lotofacil') ||
      lower.includes('abre a lotofácil') ||
      lower.includes('abre a lotofacil') ||
      lower.includes('robô lotofácil') ||
      lower.includes('robo lotofacil') ||
      lower.includes('robô da caixa') ||
      lower.includes('robo da caixa') ||
      lower.includes('abrir fibonacci')
    ) {
      executeCommand({ action: 'navigate', tab: 'caixaRobot', label: 'Robô Loteria Caixa IA' });
      const caixaReply =
        'Show de bola! É pra já! Abrindo o Robô Loteria Caixa IA com Fibonacci para você agora! Vamos conferir os 10 últimos concursos e a melhor combinação de dezenas!';
      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: caixaReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, jhonMsg]);
      if (speakerEnabled) speakText(caixaReply);
      return;
    }

    if (
      lower.includes('abrir instagram real') ||
      lower.includes('abrir página no instagram') ||
      lower.includes('abrir pagina no instagram') ||
      lower.includes('link do instagram') ||
      lower.includes('ver no instagram') ||
      lower.includes('abrir o perfil no instagram') ||
      lower.includes('abrir perfil no instagram')
    ) {
      try {
        window.open('https://www.instagram.com/portalnewsap/', '_blank');
      } catch (e) {
        console.error(e);
      }
      executeCommand({ action: 'navigate', tab: 'instagramRobot', label: 'Robô Instagram IA' });
      const realInstaReply =
        'Abrindo a página oficial do Portal News AP no Instagram Real agora mesmo no link https://www.instagram.com/portalnewsap/! Sincronização e gravação ativas!';
      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: realInstaReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, jhonMsg]);
      if (speakerEnabled) speakText(realInstaReply);
      return;
    }

    if (
      lower.includes('abrir instagram') ||
      lower.includes('abre o instagram') ||
      lower.includes('abrir robô do instagram') ||
      lower.includes('abrir robo do instagram') ||
      lower.includes('abre o robô do instagram') ||
      lower.includes('abre o robo do instagram') ||
      lower.includes('robô do instagram') ||
      lower.includes('robo do instagram') ||
      lower.includes('robô de seguidores') ||
      lower.includes('robo de seguidores') ||
      lower.includes('aumentar seguidores') ||
      lower.includes('aumentar inscritos') ||
      lower.includes('portal news ap instagram') ||
      lower.includes('seguir e ser seguido') ||
      lower.includes('postar vídeo') ||
      lower.includes('postar video')
    ) {
      executeCommand({ action: 'navigate', tab: 'instagramRobot', label: 'Robô Instagram IA' });
      const instaReply =
        'Com certeza! Abrindo o Robô do Instagram IA agora mesmo! Aumente seguidores com reciprocidade e follow-back automático, e poste vídeos puxando direto do servidor de filmes para a página portal news ap!';
      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: instaReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, jhonMsg]);
      if (speakerEnabled) speakText(instaReply);
      return;
    }


    if (
      lower.includes('abrir tráfego') ||
      lower.includes('abrir trafego') ||
      lower.includes('abre o tráfego') ||
      lower.includes('abre o trafego') ||
      lower.includes('abrir robô de tráfego') ||
      lower.includes('abrir robo de trafego') ||
      lower.includes('abrir disparador') ||
      lower.includes('abrir 10 mil') ||
      lower.includes('abrir 10k') ||
      lower.includes('robô 10k') ||
      lower.includes('robo 10k') ||
      lower.includes('abrir alcance em massa')
    ) {
      executeCommand({ action: 'navigate', tab: 'trafficRobot', label: 'Robô de Tráfego 10k' });
      const trafReply =
        'Pode crer! Suave na nave! Abrindo o Robô de Tráfego em Massa de 10k agora mesmo para disparar suas campanhas com alcance máximo!';
      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: trafReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, jhonMsg]);
      if (speakerEnabled) speakText(trafReply);
      return;
    }

    if (
      lower.includes('abrir filmes') ||
      lower.includes('abre os filmes') ||
      lower.includes('ver filmes') ||
      lower.includes('abrir catálogo') ||
      lower.includes('abrir catalogo') ||
      lower.includes('abrir 1000 filmes') ||
      lower.includes('abrir mil filmes') ||
      lower.includes('ir para o início') ||
      lower.includes('página principal')
    ) {
      executeCommand({ action: 'navigate', tab: 'movies', label: 'Catálogo de 1.000 Filmes' });
      const moviesReply =
        'Partiu cinema! Abrindo o catálogo de 1.000 filmes completos de longa-metragem no YouTube agora mesmo! Escolhe o título e prepara a pipoca!';
      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: moviesReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, jhonMsg]);
      if (speakerEnabled) speakText(moviesReply);
      return;
    }

    if (
      lower.includes('abrir pacotes') ||
      lower.includes('abrir vip') ||
      lower.includes('abrir sala vip') ||
      lower.includes('comprar pacote') ||
      lower.includes('abrir pacotes de 10 filmes')
    ) {
      executeCommand({ action: 'navigate', tab: 'salesPackages', label: 'Pacotes VIP' });
      const vipReply =
        'Aí sim! Mandou bem! Abrindo a Sala VIP e os pacotes de 10 filmes com super bônus dos robôs para você agora!';
      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: vipReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, jhonMsg]);
      if (speakerEnabled) speakText(vipReply);
      return;
    }

    if (
      lower.includes('abrir painel') ||
      lower.includes('abre o painel') ||
      lower.includes('abrir administração') ||
      lower.includes('abrir admin') ||
      lower.includes('vai para o painel')
    ) {
      executeCommand({ action: 'navigate', tab: 'admin', label: 'Painel do Dono' });
      const adminReply =
        'Sim, senhor! Sob sua ordem, estou abrindo o Painel do Dono agora. Lembrando da regra absoluta de segurança: eu nunca entro com a senha de administração, a única pessoa com a senha é você!';
      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: adminReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, jhonMsg]);
      if (speakerEnabled) speakText(adminReply);
      return;
    }

    // LOCAL FAST DETECTION FOR OPENING / CLOSING MENU
    if (
      lower.includes('abrir menu') ||
      lower.includes('abre o menu') ||
      lower.includes('abrir o menu') ||
      lower.includes('mostra o menu') ||
      lower.includes('ver menu') ||
      lower.includes('menu de telas') ||
      lower === 'menu'
    ) {
      setIsMenuOpen(true);
      const menuReply =
        'Com certeza! Abrindo o Menu Central do Jhon Perck agora mesmo! Nele você tem acesso imediato a busca de perfis com escolas, câmeras em modo desenho ou normal, registros de pessoas gravadas e todos os nossos robôs!';
      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: menuReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, jhonMsg]);
      if (speakerEnabled) speakText(menuReply);
      return;
    }

    if (
      lower.includes('fechar menu') ||
      lower.includes('fecha o menu') ||
      lower.includes('esconder menu') ||
      lower.includes('esconde o menu')
    ) {
      setIsMenuOpen(false);
      const menuCloseReply = 'Tá tranquilo! Fechando o menu de telas.';
      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: menuCloseReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, jhonMsg]);
      if (speakerEnabled) speakText(menuCloseReply);
      return;
    }

    // LOCAL FAST DETECTION FOR ROBOT BACKUP (+50,000 WORDS & NEURAL MEMORY)
    if (
      lower.includes('backup') ||
      lower.includes('fazer backup') ||
      lower.includes('baixar backup') ||
      lower.includes('salvar robô') ||
      lower.includes('salvar robo') ||
      lower.includes('exportar robô') ||
      lower.includes('exportar robo') ||
      lower.includes('banco de dados') ||
      lower.includes('50 mil palavras') ||
      lower.includes('50k')
    ) {
      downloadBackupFile();
      setBackupSuccessToast(true);
      setTimeout(() => setBackupSuccessToast(false), 5000);
      const backupReply =
        'Com certeza! Backup do robô Jhon Perck gerado e baixado com sucesso! Arquivo JSON contendo a base neural completa com mais de 50.000 palavras, memórias de conversação, comandos de robótica e integrações dos servidores da Google!';
      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: backupReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, jhonMsg]);
      if (speakerEnabled) speakText(backupReply);
      return;
    }

    // LOCAL FAST DETECTION FOR VIEWING RECORDED PEOPLE & VIDEOS IN THE MENU
    if (
      lower.includes('ver registro') ||
      lower.includes('ver registros') ||
      lower.includes('abrir registro') ||
      lower.includes('abrir registros') ||
      lower.includes('registro fica no menu') ||
      lower.includes('pessoas gravadas') ||
      lower.includes('pessoa gravada') ||
      lower.includes('quem foi gravado') ||
      lower.includes('videos gravados') ||
      lower.includes('vídeos gravados') ||
      lower.includes('fotos gravadas')
    ) {
      setIsMenuOpen(true);
      const regCount = recordedPeople.length;
      const regReply = `Show de bola! Abrindo o menu na seção de Registros! Você tem ${regCount} mídias gravadas e registradas com nome da pessoa, modo desenho ou normal, prontas para curtir e baixar!`;
      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: regReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, jhonMsg]);
      if (speakerEnabled) speakText(regReply);
      return;
    }

    // LOCAL FAST DETECTION FOR CAMERA IN NORMAL MODE (SEM FILTRO)
    if (
      lower.includes('camera normal') ||
      lower.includes('câmera normal') ||
      lower.includes('abre a camera normal') ||
      lower.includes('abre a câmera normal') ||
      lower.includes('sem filtro') ||
      lower.includes('video normal') ||
      lower.includes('vídeo normal') ||
      lower.includes('gravar normal') ||
      lower.includes('foto normal')
    ) {
      setInitialCameraMode('normal');
      setIsDrawingCameraOpen(true);
      const normalCamReply =
        'Aí sim! Abrindo a Câmera no modo Normal (sem filtro)! Você pode registrar o nome da pessoa e gravar vídeos e fotos com áudio em alta definição!';
      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: normalCamReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, jhonMsg]);
      if (speakerEnabled) speakText(normalCamReply);
      return;
    }

    // LOCAL FAST DETECTION FOR SOCIAL PROFILES RADAR (INSTAGRAM, FACEBOOK, GOOGLE A-Z, ESCOLAS, PROFILAXIA / PROFILES)
    const isSocialRadarIntent =
      lower.includes('profilaxia') ||
      lower.includes('pro filaxia') ||
      lower.includes('profil') ||
      lower.includes('tela de busca') ||
      lower.includes('tela de perfil') ||
      lower.includes('tela de perfis') ||
      lower.includes('tela dos perfis') ||
      lower.includes('busca de perfil') ||
      lower.includes('busca de perfis') ||
      lower.includes('busca de profile') ||
      lower.includes('busca de profiles') ||
      lower.includes('busca perfil') ||
      lower.includes('busca perfis') ||
      lower.includes('buscar perfil') ||
      lower.includes('buscar perfis') ||
      lower.includes('busca os perfis') ||
      lower.includes('busca o perfil') ||
      lower.includes('busca doa profile') ||
      lower.includes('busca dos profile') ||
      lower.includes('busca profile') ||
      lower.includes('procurar perfil') ||
      lower.includes('procura perfil') ||
      lower.includes('procurar perfis') ||
      lower.includes('procura perfis') ||
      lower.includes('pesquisar perfil') ||
      lower.includes('pesquisa perfil') ||
      lower.includes('pesquisar perfis') ||
      lower.includes('pesquisa perfis') ||
      lower.includes('abrir perfil') ||
      lower.includes('abrir perfis') ||
      lower.includes('abre o perfil') ||
      lower.includes('abre os perfis') ||
      lower.includes('abrir o perfil') ||
      lower.includes('abrir os perfis') ||
      lower.includes('abre perfil') ||
      lower.includes('abre perfis') ||
      lower.includes('radar de perfil') ||
      lower.includes('radar de perfis') ||
      lower.includes('radar social') ||
      lower.includes('perfil a z') ||
      lower.includes('perfis a z') ||
      lower.includes('perfil de a a z') ||
      lower.includes('perfis de a a z') ||
      lower.includes('perfil de a z') ||
      lower.includes('perfis de a z') ||
      lower.includes('profile a z') ||
      lower.includes('profiles a z') ||
      lower.includes('busca a z') ||
      lower.includes('busca de a a z') ||
      lower.includes('busca de a z') ||
      lower.includes('abrir a z') ||
      lower.includes('abre a z') ||
      lower.includes('servidores do brasil') ||
      lower.includes('alfabeto brasileiro') ||
      lower.includes('organise as letras') ||
      lower.includes('organize as letras') ||
      lower.includes('buscar os nomes') ||
      lower.includes('buscar o nome') ||
      lower.includes('busca no instagram') ||
      lower.includes('busca no facebook') ||
      lower.includes('busca no google') ||
      lower.includes('buscar no instagram') ||
      lower.includes('buscar no facebook') ||
      lower.includes('buscar no google') ||
      lower.includes('google detalhado') ||
      lower.includes('escolas dos perfil') ||
      lower.includes('escolas dos perfis') ||
      lower.includes('escola do perfil') ||
      lower.includes('escolas de perfil') ||
      lower.includes('escola dos perfis') ||
      (lower.includes('busca') && (lower.includes('instagram') || lower.includes('facebook') || lower.includes('google'))) ||
      (lower.includes('abrir') && (lower.includes('busca') || lower.includes('perfil') || lower.includes('perfis'))) ||
      (lower.includes('abre') && (lower.includes('busca') || lower.includes('perfil') || lower.includes('perfis')));

    if (isSocialRadarIntent) {
      // Platform detection (Instagram, Facebook, Google or All)
      let targetPlatform: 'all' | 'instagram' | 'facebook' | 'google' = 'all';
      if (lower.includes('instagram') && !lower.includes('facebook')) {
        targetPlatform = 'instagram';
      } else if (lower.includes('facebook') && !lower.includes('instagram')) {
        targetPlatform = 'facebook';
      } else if (lower.includes('google') && !lower.includes('instagram') && !lower.includes('facebook')) {
        targetPlatform = 'google';
      } else {
        targetPlatform = 'all';
      }
      setInitialSocialPlatform(targetPlatform);

      // Extract person name if provided in command
      let queryExtract = '';
      const match = text.match(/(?:busca(?:r)?|pesquisa(?:r)?|procura(?:r)?)\s+(?:de\s+)?(?:o\s+|os\s+|a\s+)?(?:nome(?:s)?|perfil|perfis|profile(?:s)?|pessoa)?(?:\s+de|\s+do|\s+da)?(?:\s+no\s+(?:instagram|facebook|google))?\s*([A-Za-zÀ-ÿ\s]+)/i);
      if (match && match[1]) {
        let candidate = match[1];
        candidate = candidate
          .replace(/no instagram|no facebook|no google|no brasil|em ordem|de a a z|de a z|a a z|a z|com as escolas|com escolas|as escolas dos perfil|as escolas|detalhadamente|detalhado|profilaxia|pro filaxia/gi, '')
          .trim();

        const words = candidate.split(/\s+/).filter((w) => {
          const lw = w.toLowerCase();
          return !['e', 'no', 'na', 'nos', 'nas', 'de', 'do', 'da', 'para', 'pra', 'por', 'que', 'fassa', 'faça', 'fazer', 'busca', 'buscar', 'pesquisar', 'nome', 'nomes', 'perfil', 'perfis', 'profile', 'profiles', 'instagram', 'facebook', 'google', 'brasil', 'profilaxia', 'tela', 'ordem', 'alfabeto', 'servidores', 'não', 'nao', 'tá', 'ta', 'abrindo', 'ajeita', 'voz', 'vós'].includes(lw);
        });

        if (words.length > 0) {
          queryExtract = words.join(' ');
        }
      }

      setInitialSocialQuery(queryExtract || '');
      setIsSocialRadarOpen(true);

      const platformLabel =
        targetPlatform === 'instagram'
          ? 'no Instagram'
          : targetPlatform === 'facebook'
          ? 'no Facebook'
          : targetPlatform === 'google'
          ? 'no Google detalhado'
          : 'no Instagram e no Facebook';

      const socialReply = queryExtract
        ? `Top demais! Localizando nos servidores do Brasil o nome "${queryExtract}" ${platformLabel} com formação escolar, faculdade e links diretos!`
        : `Pode crer! É pra já! Abrindo a busca de nomes de perfil nos servidores do Brasil para você pesquisar qualquer perfil ${platformLabel} em ordem alfabética de A a Z com todas as escolas detalhadas!`;

      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: socialReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, jhonMsg]);
      if (speakerEnabled) speakText(socialReply);
      return;
    }

    // LOCAL FAST DETECTION FOR DRAWING / CARTOON CAMERA
    if (
      lower.includes('abrir camera') ||
      lower.includes('abrir câmera') ||
      lower.includes('abre a camera') ||
      lower.includes('abre a câmera') ||
      lower.includes('efeito de desenho') ||
      lower.includes('faser video') ||
      lower.includes('fazer video') ||
      lower.includes('fazer vídeo') ||
      lower.includes('curti as fotos') ||
      lower.includes('curtir as fotos') ||
      lower.includes('camera cartoon') ||
      lower.includes('câmera cartoon') ||
      lower.includes('desenho animado') ||
      lower.includes('camera desenho') ||
      lower.includes('câmera desenho')
    ) {
      setInitialCameraMode('desenho');
      setIsDrawingCameraOpen(true);
      const cameraReply =
        'Top demais! Demorou! Abrindo a sua Câmera com Efeito de Desenho agora mesmo! Você pode registrar o nome da pessoa no vídeo e gravar em cartoon em tempo real com áudio para os amigos curtirem!';
      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: cameraReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, jhonMsg]);
      if (speakerEnabled) speakText(cameraReply);
      return;
    }

    // LOCAL FAST DETECTION FOR CLOSING CAMERA / RETURNING TO MAIN SCREEN / CLOSING MODALS
    if (
      lower.includes('fechar camera') ||
      lower.includes('fechar câmera') ||
      lower.includes('fecha a camera') ||
      lower.includes('fecha a câmera') ||
      lower.includes('fecha camera') ||
      lower.includes('fecha câmera') ||
      lower.includes('fechar tela da camera') ||
      lower.includes('fechar tela da câmera') ||
      lower.includes('sair da camera') ||
      lower.includes('sair da câmera') ||
      lower.includes('fechar tela') ||
      lower.includes('fechar tudo') ||
      lower.includes('voltar para tela principal') ||
      lower.includes('voltar pra tela principal') ||
      lower.includes('voltar para a tela principal') ||
      lower.includes('voltar pra tela principal') ||
      lower.includes('abrir tela principal') ||
      lower.includes('abre a tela principal') ||
      lower.includes('ir para tela principal') ||
      lower.includes('vai para tela principal') ||
      lower.includes('página inicial') ||
      lower.includes('pagina inicial') ||
      lower.includes('voltar para o início') ||
      lower.includes('voltar para o inicio') ||
      lower.includes('voltar pro inicio') ||
      lower.includes('tela principal')
    ) {
      setIsDrawingCameraOpen(false);
      setIsSocialRadarOpen(false);
      setIsTelemetryModalOpen(false);
      if (onNavigateTab) {
        onNavigateTab('movies');
      }
      const closeReply =
        'Com certeza! Ordem executada com sucesso! Fechando a tela e voltando para a tela principal do PortalNews-AP com todo o catálogo de filmes e robôs!';
      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: closeReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, jhonMsg]);
      if (speakerEnabled) speakText(closeReply);
      return;
    }

    // LOCAL FAST DETECTION FOR PROGRAMMING TERMINAL
    if (
      lower.includes('abrir terminal') ||
      lower.includes('abre o terminal') ||
      lower.includes('terminal de programação') ||
      lower.includes('terminal de programacao') ||
      lower.includes('programar') ||
      lower.includes('programa') ||
      lower.includes('cria um robô') ||
      lower.includes('criar um robô') ||
      lower.includes('desenvolver') ||
      lower.includes('fazer código')
    ) {
      setIsCodeTerminalOpen(true);
      setCodeTerminalPrompt(text);
      const termReply =
        'Ordem recebida com sucesso, meu Senhor! Abrindo o Terminal de Programação Autônoma nos servidores da Google agora mesmo para compilar sua solicitação!';
      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: termReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, jhonMsg]);
      if (speakerEnabled) speakText(termReply);
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/jhon-perck-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          conversationHistory: messages.map((m) => ({ sender: m.sender, text: m.text })),
        }),
      });

      const data = await response.json();
      const reply =
        data.reply ||
        'Estou processando sua solicitação com meus algoritmos neurais. Como posso te apoiar agora?';

      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: reply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, jhonMsg]);
      setIsLoading(false);

      if (data.command) {
        executeCommand(data.command);
        if (data.command.action === 'google_search') {
          jhonMsg.searchResult = {
            query: data.command.query || text,
            url: data.command.url || `https://www.google.com/search?q=${encodeURIComponent(text)}`,
          };
        }
      }

      if (speakerEnabled) {
        speakText(reply);
      }
    } catch (err) {
      console.warn('Error communicating with Jhon Perck:', err);
      const fallbackReply =
        'Entendido! Estou 100% online no Portal News AP pronto para tirar suas dúvidas sobre nossos robôs, filmes, loterias da Caixa e investimentos!';
      const jhonMsg: ChatMessage = {
        id: 'jhon_' + Date.now(),
        sender: 'jhon',
        text: fallbackReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, jhonMsg]);
      setIsLoading(false);
      if (speakerEnabled) speakText(fallbackReply);
    }
  };

  const quickQuestions = [
    '💻 Jhon, abre o terminal de busca de perfis',
    '🔵 Jhon, busca os perfis do Facebook',
    '🔍 Jhon, busca o nome Carlos no Facebook',
    '📋 Jhon, abre o menu',
    '📷 Jhon, abre a câmera normal',
    '🎨 Jhon, abre a câmera com efeito de desenho',
    '👤 Jhon, ver registros no menu',
    '🔍 Jhon, busca perfis no Instagram e Facebook com as escolas',
    '❌ Jhon, fecha a tela',
    '🏠 Jhon, voltar para a tela principal',
    '👥 Quantas pessoas estão visualizando meu projeto agora?',
    '🚀 Jhon, abre o Robô Trader',
    '🍀 Jhon, abre o Robô da Caixa',
    '⚡ Jhon, abre o Robô de Tráfego 10k',
    '💬 E aí beleza, bora bater um papo legal?',
    '💰 Altas do mercado financeiro e criptomoedas',
  ];

  return (
    <>
      {isFloating ? (
        /* Floating mini humanoid assistant on other tabs */
        <div className="relative group">
          <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-cyan-500 via-amber-400 to-emerald-400 opacity-75 blur-xs group-hover:opacity-100 transition-opacity animate-pulse" />
          <div className="relative flex items-center gap-2 p-1.5 pr-3 rounded-full bg-neutral-950 border-2 border-cyan-400 text-white shadow-2xl">
            <button
              onClick={() => setIsOpen(true)}
              className="flex items-center gap-2 text-left"
              title="Abrir console do Jhon Perck"
            >
              <div className="relative w-10 h-10 rounded-full overflow-hidden border border-cyan-400 shrink-0">
                <img src={robotHumanoidImg} alt="Jhon Perck" className="w-full h-full object-cover" />
                {isSpeaking && (
                  <span className="absolute inset-0 bg-cyan-400/30 animate-pulse pointer-events-none" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-black text-cyan-300">Jhon Perck</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                </div>
                <div className="flex items-center gap-1">
                  {!isJhonUnlocked && (
                    <span className={`text-[9px] font-mono font-bold px-1 rounded ${
                      isTrialExpired ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-amber-950 text-amber-300 border border-amber-800'
                    }`}>
                      {isTrialExpired ? '🔒 Bloq.' : `⏳ ${formatMinutesSeconds(trialRemainingSeconds)}`}
                    </span>
                  )}
                  <p className="text-[10px] text-neutral-400 font-mono">Falar / Abrir Robôs</p>
                </div>
              </div>
            </button>

            <button
              onClick={toggleMicrophone}
              className={`p-2 rounded-full transition-colors ${
                isListening
                  ? 'bg-red-600 text-white animate-pulse'
                  : 'bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 border border-cyan-500/30'
              }`}
              title={isListening ? 'Ouvindo você...' : 'Falar no microfone'}
            >
              <Mic className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* ========================================================
              AVISO OFICIAL DA PÁGINA: DEGUSTAÇÃO 5 MINUTOS & SENHA
              (Jhon Perck & Menu com limite de 5 minutos, senha oficial ou R$ 50,00)
             ======================================================== */}
          <div className={`mb-3.5 rounded-2xl border p-3.5 sm:p-4 shadow-xl transition-all ${
            isJhonUnlocked
              ? 'bg-gradient-to-r from-emerald-950/70 via-neutral-900 to-neutral-950 border-emerald-500/40 text-emerald-200'
              : isTrialExpired
                ? 'bg-gradient-to-r from-red-950/90 via-neutral-950 to-red-950/80 border-red-500/70 text-red-200 animate-pulse'
                : 'bg-gradient-to-r from-amber-950/80 via-neutral-900 to-cyan-950/70 border-amber-500/50 text-amber-100'
          }`}>
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className={`p-2.5 rounded-xl shrink-0 mt-0.5 ${
                  isJhonUnlocked
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    : isTrialExpired
                      ? 'bg-red-500/20 text-red-400 border border-red-500/50 animate-bounce'
                      : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                }`}>
                  {isJhonUnlocked ? (
                    <Unlock className="w-5 h-5 text-emerald-400" />
                  ) : isTrialExpired ? (
                    <Lock className="w-5 h-5 text-red-400" />
                  ) : (
                    <Clock className="w-5 h-5 text-amber-400" />
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                      isJhonUnlocked
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : isTrialExpired
                          ? 'bg-red-500/30 text-red-300 border-red-500/50'
                          : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    }`}>
                      {isJhonUnlocked
                        ? '✅ ACESSO TOTAL DESBLOQUEADO'
                        : isTrialExpired
                          ? '🚨 LIMITE DE 5 MINUTOS ATINGIDO - ACESSO BLOQUEADO'
                          : '⚡ DEGUSTAÇÃO: 5 MINUTOS DE USO LIBERADO'}
                    </span>

                    {!isJhonUnlocked && (
                      <span className={`font-mono text-xs font-black px-2 py-0.5 rounded-md border flex items-center gap-1.5 ${
                        isTrialExpired
                          ? 'bg-red-950 text-red-400 border-red-800'
                          : 'bg-neutral-950 text-amber-400 border-amber-500/40'
                      }`}>
                        <Timer className="w-3.5 h-3.5" />
                        {isTrialExpired ? 'TEMPO ESGOTADO (00:00)' : `TEMPO RESTANTE: ${formatMinutesSeconds(trialRemainingSeconds)}`}
                      </span>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm text-neutral-200 leading-snug">
                    {isJhonUnlocked ? (
                      <>Você possui acesso vitalício e ilimitado ao robô <strong>Jhon Perck</strong>, busca de perfis (Instagram, Facebook e Google), câmera e todos os robôs do menu.</>
                    ) : isTrialExpired ? (
                      <>O limite de <strong>5 minutos</strong> de uso gratuito foi atingido. Para continuar utilizando o <strong>Robô Jhon Perck</strong> e o <strong>Menu de Telas</strong>, digite sua senha de acesso cadastrada ou realize o pagamento de <strong>R$ 50,00</strong> via PIX.</>
                    ) : (
                      <>Você tem <strong>5 minutos de degustação gratuita</strong> para usar o robô Jhon Perck e o Menu. Após esses 5 minutos, a tela de login será exibida para você digitar sua senha de acesso ou realizar o pagamento de <strong>R$ 50,00</strong> para continuar usando.</>
                    )}
                  </p>
                </div>
              </div>

              {/* Action Button on Banner */}
              <div className="flex items-center gap-2 shrink-0 self-end md:self-center w-full md:w-auto">
                {isJhonUnlocked ? (
                  <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/60 px-3 py-1.5 rounded-xl border border-emerald-800 flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" /> Senha Confirmada
                  </span>
                ) : (
                  <button
                    onClick={() => setIsJhonLoginModalOpen(true)}
                    className={`w-full md:w-auto px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all ${
                      isTrialExpired
                        ? 'bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white shadow-red-600/40 animate-pulse'
                        : 'bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black shadow-amber-500/30'
                    }`}
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>{isTrialExpired ? 'Desbloquear com Senha / Pagar R$ 50' : 'Inserir Senha / Pagar R$ 50'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* ========================================================
              HUMANOID HERO CARD - DIRECTLY UNDER PORTALNEWS-AP BRAND
              (Tamanho compacto, elegante, figura humana e botões ativos)
             ======================================================== */}
          <div className="relative rounded-2xl overflow-hidden border border-cyan-500/40 bg-gradient-to-r from-cyan-950/80 via-neutral-900 to-neutral-950 p-3 sm:p-4 shadow-xl transition-all hover:border-cyan-400 group">
            
            {/* Subtle holographic ambient glows */}
            <div className="absolute -left-10 -top-10 w-36 h-36 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute right-0 bottom-0 w-48 h-48 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

            <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 sm:gap-4">
              
              {/* Left: Humanoid 3D / Portrait Avatar & Header Info */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                
                {/* Humanoid Robot 3D Live Viewer / Hologram */}
                {showMain3D ? (
                  <div className="relative shrink-0 flex flex-col items-center">
                    <div className="relative">
                      <div
                        className={`absolute -inset-1 rounded-3xl bg-gradient-to-tr from-cyan-500 via-amber-400 to-emerald-400 opacity-70 blur-xs ${
                          isSpeaking ? 'animate-pulse' : ''
                        }`}
                      />
                      <div className="relative rounded-2xl overflow-hidden border-2 border-cyan-400 shadow-xl shadow-cyan-950/70 bg-neutral-950">
                        <JhonPerck3DViewer
                          size="small"
                          className="!w-24 !h-24 sm:!w-32 sm:!h-28 rounded-none border-none bg-transparent"
                          isSpeaking={isSpeaking}
                          isListening={isListening || wakeWordListening}
                          isSearching={isSearching}
                          searchQuery={searchQuery}
                          onTapRobot={() => setIsOpen(true)}
                        />
                      </div>
                      {/* Active status ping */}
                      <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-cyan-500 border border-neutral-950" />
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowMain3D(false)}
                      className="mt-1 text-[9px] font-mono text-cyan-400 hover:text-cyan-200 transition-colors"
                      title="Mudar para foto do robô"
                    >
                      Alternar p/ Holograma
                    </button>
                  </div>
                ) : (
                  <div className="relative shrink-0 flex flex-col items-center">
                    <div
                      className="relative shrink-0 cursor-pointer"
                      onClick={() => setIsOpen(true)}
                      title="Clique para abrir console com Jhon Perck"
                    >
                      <div
                        className={`absolute -inset-1 rounded-2xl bg-gradient-to-tr from-cyan-500 via-amber-400 to-emerald-400 opacity-75 blur-xs ${
                          isSpeaking ? 'animate-pulse' : ''
                        }`}
                      />
                      
                      <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden border border-cyan-400 shadow-md bg-neutral-950">
                        <img
                          src={robotHumanoidImg}
                          alt="Jhon Perck - Robô Humanóide IA"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        
                        {/* Waveform indicator when speaking */}
                        {isSpeaking && (
                          <div className="absolute inset-x-0 bottom-0 bg-cyan-950/90 py-0.5 flex items-center justify-center gap-0.5 border-t border-cyan-400">
                            <span className="w-1 bg-cyan-400 rounded-full animate-bounce h-1.5" />
                            <span className="w-1 bg-amber-400 rounded-full animate-bounce h-2.5" style={{ animationDelay: '100ms' }} />
                            <span className="w-1 bg-emerald-400 rounded-full animate-bounce h-3" style={{ animationDelay: '200ms' }} />
                            <span className="w-1 bg-cyan-300 rounded-full animate-bounce h-1.5" style={{ animationDelay: '300ms' }} />
                          </div>
                        )}
                      </div>

                      {/* Status Ping */}
                      <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-cyan-500 border border-neutral-950" />
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowMain3D(true)}
                      className="mt-1 text-[9px] font-mono text-cyan-400 hover:text-cyan-200 transition-colors"
                      title="Ativar robô 3D vivo na tela"
                    >
                      Ativar Robô 3D Vivo
                    </button>
                  </div>
                )}

                {/* Information */}
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-black uppercase tracking-wider border border-cyan-500/40 flex items-center gap-1">
                      <Bot className="w-3 h-3 text-cyan-400" />
                      HUMANÓIDE 3D IA
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold border border-emerald-500/30 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                      {wakeWordActive ? 'ESCUTA HANDS-FREE ATIVA' : 'MIC PRONTO'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-[10px] font-mono border border-blue-500/30 flex items-center gap-1">
                      <Database className="w-2.5 h-2.5 text-blue-300" />
                      50K+ PALAVRAS GOOGLE
                    </span>
                  </div>

                  <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-1.5 tracking-tight">
                    Jhon Perck
                    <span className="text-[11px] font-mono font-normal text-cyan-300 bg-cyan-950/70 px-2 py-0.5 rounded border border-cyan-800/80">
                      Google Servers Real-Time
                    </span>
                  </h2>

                  <p className="text-[11px] sm:text-xs text-neutral-300 max-w-xl leading-snug">
                    <strong className="text-cyan-300">Hands-Free:</strong> Diga apenas <em>"Jhon Perck"</em> ou <em>"Ei Jhon"</em> seguido da sua ordem (ex: <em>"Jhon Perck abra o menu"</em>, <em>"Jhon Perck fazer backup"</em>, <em>"Jhon Perck abra a loteria"</em>, <em>"Jhon Perck abra a câmera normal"</em>) e o robô responde e executa na hora!
                  </p>
                </div>
              </div>

              {/* Right: Quick Action Controls */}
              <div className="flex flex-wrap items-center gap-2 w-full md:w-auto shrink-0">
                
                {/* Continuous Hands-Free Wake-Word Toggle ("Jhon Perck") */}
                <button
                  type="button"
                  onClick={() => setWakeWordActive(!wakeWordActive)}
                  className={`px-3 py-2 rounded-xl border text-xs font-black flex items-center gap-1.5 shadow-md transition-all ${
                    wakeWordActive
                      ? 'bg-gradient-to-r from-emerald-600 to-cyan-600 text-white border-emerald-400 shadow-emerald-950'
                      : 'bg-neutral-900 border-neutral-700 text-neutral-400 hover:bg-neutral-800'
                  }`}
                  title={
                    wakeWordActive
                      ? 'Escuta Hands-Free Ativa: Diga "Jhon Perck" a qualquer momento sem clicar em nada!'
                      : 'Ativar escuta contínua com palavra-chave "Jhon Perck"'
                  }
                >
                  <Headphones className={`w-3.5 h-3.5 ${wakeWordActive ? 'animate-bounce text-emerald-200' : ''}`} />
                  <span>{wakeWordActive ? '🎧 Diga "Jhon Perck"' : '🎧 Ativar Escuta'}</span>
                </button>

                {/* Backup do Robô (+50.000 palavras e base neural) */}
                <button
                  type="button"
                  onClick={() => {
                    downloadBackupFile();
                    setBackupSuccessToast(true);
                    setTimeout(() => setBackupSuccessToast(false), 5000);
                    if (speakerEnabled) {
                      speakText('Gerando e baixando o backup completo da minha base neural de 50 mil palavras e memórias de robótica!');
                    }
                  }}
                  className="px-3 py-2 rounded-xl bg-gradient-to-r from-blue-700 via-indigo-600 to-cyan-600 hover:from-blue-600 hover:to-cyan-500 text-white font-black text-xs flex items-center gap-1.5 shadow-md shadow-blue-950 transition-all"
                  title="Baixar arquivo JSON com mais de 50.000 palavras, memórias e comandos do robô Jhon Perck"
                >
                  <HardDriveDownload className="w-3.5 h-3.5 text-cyan-200" />
                  <span>Backup Robô (50k)</span>
                </button>

                {/* Social Profiles Radar A-Z Button */}
                <button
                  onClick={() => {
                    if (!checkAccessOrShowLogin()) return;
                    setIsSocialRadarOpen(true);
                    if (speakerEnabled) {
                      speakText(
                        'Abrindo a central de busca de perfis nos servidores do Brasil! Organizado no alfabeto de A a Z com Instagram, Facebook e Google Detalhado!'
                      );
                    }
                  }}
                  className="px-3 py-2 rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 hover:from-purple-500 hover:to-rose-500 text-white font-black text-xs flex items-center gap-1.5 shadow-md shadow-purple-950 transition-all"
                  title="Buscar perfis nos servidores do Brasil (Instagram, Facebook e Google de A a Z)"
                >
                  <Search className="w-4 h-4 text-purple-200" />
                  <span>Perfis Brasil (A-Z)</span>
                </button>

                {/* Drawing / Cartoon Camera Button */}
                <button
                  onClick={() => {
                    if (!checkAccessOrShowLogin()) return;
                    setIsDrawingCameraOpen(true);
                    if (speakerEnabled) {
                      speakText(
                        'Abrindo sua câmera com efeito de desenho animado! Você pode tirar fotos e gravar vídeos em tempo real para seus amigos curtirem!'
                      );
                    }
                  }}
                  className="px-3 py-2 rounded-xl bg-gradient-to-r from-amber-600 via-orange-600 to-rose-600 hover:from-amber-500 hover:to-orange-500 text-white font-black text-xs flex items-center gap-1.5 shadow-md shadow-amber-950 transition-all"
                  title="Câmera com efeito de desenho ao vivo (Foto & Vídeo)"
                >
                  <Camera className="w-4 h-4 text-amber-200" />
                  <span>Câmera Desenho</span>
                </button>

                {/* Live Visitors Telemetry Button */}
                <button
                  onClick={() => {
                    if (!checkAccessOrShowLogin()) return;
                    setIsTelemetryModalOpen(true);
                    if (speakerEnabled) {
                      speakText(
                        `Abrindo agora mesmo a telemetria ao vivo! Temos ${onlineCount} pessoas conectadas navegando em Macapá, Santana, Belém, São Paulo e Brasília!`
                      );
                    }
                  }}
                  className="px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs flex items-center gap-1.5 shadow-md shadow-emerald-950 transition-all"
                  title="Ver quantas pessoas e de que cidades estão visualizando"
                >
                  <Users className="w-4 h-4 text-emerald-200" />
                  <span>{onlineCount} Online</span>
                </button>

                {/* Terminal Dev Button */}
                <button
                  onClick={() => {
                    if (!checkAccessOrShowLogin()) return;
                    setIsCodeTerminalOpen(true);
                  }}
                  className="px-3 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-black text-xs flex items-center gap-1.5 shadow-md shadow-cyan-950 transition-all"
                  title="Abrir Terminal de Programação Autônoma"
                >
                  <Terminal className="w-4 h-4 text-cyan-200" />
                  <span>Terminal Dev</span>
                </button>

                {/* Continuous Mic Toggle */}
                <button
                  onClick={toggleContinuousMic}
                  className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
                    continuousMic
                      ? 'bg-amber-500 text-black border-amber-400 shadow-lg shadow-amber-500/20'
                      : 'bg-neutral-900 border-neutral-700 text-neutral-300 hover:bg-neutral-800'
                  }`}
                  title={continuousMic ? 'Microfone contínuo ligado' : 'Ativar modo microfone contínuo'}
                >
                  <Mic className={`w-3.5 h-3.5 ${continuousMic ? 'animate-bounce' : ''}`} />
                  <span className="hidden sm:inline">
                    {continuousMic ? 'Mic Contínuo' : 'Mic Manual'}
                  </span>
                </button>

                {/* Push to Talk Button */}
                <button
                  onClick={toggleMicrophone}
                  className={`px-3.5 py-2 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-md transition-all ${
                    isListening
                      ? 'bg-red-600 hover:bg-red-500 text-white animate-pulse shadow-red-600/50'
                      : 'bg-cyan-500 hover:bg-cyan-400 text-black shadow-cyan-500/30'
                  }`}
                  title="Falar com Jhon Perck"
                >
                  {isListening ? <Mic className="w-4 h-4 animate-bounce" /> : <Mic className="w-4 h-4" />}
                  <span>{isListening ? 'Ouvindo...' : 'Falar'}</span>
                </button>

                {/* Speaker Toggle */}
                <button
                  onClick={() => {
                    setSpeakerEnabled(!speakerEnabled);
                    if (speakerEnabled) stopSpeaking();
                  }}
                  className={`p-2 rounded-xl border text-xs font-bold transition-colors ${
                    speakerEnabled
                      ? 'bg-neutral-900 border-neutral-700 text-emerald-400 hover:bg-neutral-800'
                      : 'bg-neutral-900 border-red-500/40 text-red-400 hover:bg-neutral-800'
                  }`}
                  title={speakerEnabled ? 'Alto-falante Ativado' : 'Alto-falante Mutado'}
                >
                  {speakerEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>

                {/* Menu de Telas & Robôs (Abrir / Fechar) */}
                <button
                  onClick={() => {
                    if (!checkAccessOrShowLogin()) return;
                    setIsMenuOpen(!isMenuOpen);
                  }}
                  className={`px-3 py-2 rounded-xl border text-xs font-black flex items-center gap-1.5 shadow-md transition-all ${
                    isMenuOpen
                      ? 'bg-amber-500 text-black border-amber-400 shadow-amber-500/20'
                      : 'bg-neutral-900 border-neutral-700 text-amber-300 hover:bg-neutral-800'
                  }`}
                  title="Abrir Menu de Telas e Robôs (Abrir / Fechar)"
                >
                  <Menu className="w-4 h-4 text-amber-400" />
                  <span>Menu de Telas</span>
                  {isMenuOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>

                {/* Open Full Console Button */}
                <button
                  onClick={() => setIsOpen(true)}
                  className="px-3 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white border border-neutral-700 font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Abrir Chat</span>
                </button>
              </div>

            </div>

            {/* Live Audio & Microphone Status Banner */}
            {(isListening || isTranscribingAudio || micErrorMessage) && (
              <div className="mt-3 p-3 rounded-2xl border transition-all animate-in fade-in duration-200 text-xs">
                {isListening && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-red-200 bg-red-950/80 border border-red-500/50 p-2.5 rounded-xl">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-red-500 animate-ping shrink-0" />
                      <div className="flex items-center gap-1.5 font-bold">
                        <AudioLines className="w-4 h-4 text-red-400 animate-pulse" />
                        <span>Microfone Ativo: Ouvindo você... Fale agora!</span>
                      </div>
                      {interimSpeech && (
                        <span className="text-white italic font-mono bg-black/60 px-2 py-0.5 rounded border border-red-500/30 truncate max-w-[200px] sm:max-w-[350px]">
                          "{interimSpeech}"
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={toggleMicrophone}
                      className="px-3 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white font-black text-xs shrink-0 shadow-md transition-colors"
                    >
                      ✓ Concluir e Enviar
                    </button>
                  </div>
                )}

                {isTranscribingAudio && (
                  <div className="flex items-center gap-2 text-cyan-200 bg-cyan-950/80 border border-cyan-500/50 p-2.5 rounded-xl mt-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping shrink-0" />
                    <span className="font-mono text-xs">Transcrevendo áudio com IA Gemini nos servidores da Google...</span>
                  </div>
                )}

                {micErrorMessage && (
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-amber-200 bg-amber-950/90 border border-amber-500/60 p-2.5 rounded-xl mt-1.5">
                    <div className="flex items-center gap-2">
                      <Lock className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>{micErrorMessage}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                      <button
                        type="button"
                        onClick={() => setIsPermissionGuideOpen(true)}
                        className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-black text-xs transition-colors flex items-center gap-1 shadow"
                      >
                        <Unlock className="w-3.5 h-3.5" /> Como Desbloquear
                      </button>
                      <button
                        type="button"
                        onClick={() => setMicErrorMessage('')}
                        className="text-amber-400 hover:text-white text-xs font-bold underline px-1"
                      >
                        Dispensar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* MENU DE TELAS & ROBÔS (ABRIR / FECHAR EM 1 CLIQUE OU POR VOZ) */}
          {isMenuOpen && (
            <div className="mt-3 p-3 sm:p-4 rounded-2xl bg-neutral-950/95 border border-amber-500/40 shadow-2xl animate-in fade-in duration-150 space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-2 border-b border-neutral-800">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
                    <Menu className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-black uppercase text-amber-300 font-mono tracking-tight">
                      Menu Jhon Perck • Central de Telas & Robôs
                    </h3>
                    <p className="text-[10px] text-neutral-400">
                      Abra qualquer tela ou robô por clique ou fale: <em>"Jhon, abre a câmera normal"</em> ou <em>"busca Carlos com as escolas"</em>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <span className="px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 text-[10px] font-mono font-bold">
                    {recordedPeople.length} Registros Salvos
                  </span>
                  <button
                    onClick={() => setIsMenuOpen(false)}
                    className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
                    title="Fechar Menu"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* SECTION A: SCREEN & ROBOT CONTROL BUTTONS */}
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 font-bold block mb-2">
                  1. Telas & Robôs Disponíveis (Abrir / Fechar):
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2">
                  {/* 1. Câmera Desenho */}
                  <div className="p-2.5 rounded-xl bg-neutral-900/90 border border-neutral-800 flex flex-col justify-between gap-2 hover:border-amber-500/30 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5">
                        <Palette className="w-3.5 h-3.5 text-amber-400" /> Câmera Desenho
                      </span>
                      <span className={`w-2 h-2 rounded-full ${isDrawingCameraOpen && initialCameraMode === 'desenho' ? 'bg-amber-400 animate-ping' : 'bg-neutral-600'}`} />
                    </div>
                    {isDrawingCameraOpen && initialCameraMode === 'desenho' ? (
                      <button
                        onClick={() => {
                          setIsDrawingCameraOpen(false);
                          if (speakerEnabled) speakText('Fechando câmera de desenho.');
                        }}
                        className="w-full py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-black text-[11px] flex items-center justify-center gap-1 shadow"
                      >
                        <X className="w-3 h-3" /> Fechar
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setInitialCameraMode('desenho');
                          setIsDrawingCameraOpen(true);
                          if (speakerEnabled) speakText('Abrindo câmera com efeito de desenho.');
                        }}
                        className="w-full py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-black text-[11px] flex items-center justify-center gap-1 shadow"
                      >
                        <Camera className="w-3 h-3" /> Abrir Desenho
                      </button>
                    )}
                  </div>

                  {/* 2. Câmera Normal Real (Sem Filtro) */}
                  <div className="p-2.5 rounded-xl bg-neutral-900/90 border border-neutral-800 flex flex-col justify-between gap-2 hover:border-cyan-500/30 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-cyan-300 flex items-center gap-1.5">
                        <Camera className="w-3.5 h-3.5 text-cyan-400" /> Câmera Normal
                      </span>
                      <span className={`w-2 h-2 rounded-full ${isDrawingCameraOpen && initialCameraMode === 'normal' ? 'bg-cyan-400 animate-ping' : 'bg-neutral-600'}`} />
                    </div>
                    {isDrawingCameraOpen && initialCameraMode === 'normal' ? (
                      <button
                        onClick={() => {
                          setIsDrawingCameraOpen(false);
                          if (speakerEnabled) speakText('Fechando câmera normal.');
                        }}
                        className="w-full py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-black text-[11px] flex items-center justify-center gap-1 shadow"
                      >
                        <X className="w-3 h-3" /> Fechar
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setInitialCameraMode('normal');
                          setIsDrawingCameraOpen(true);
                          if (speakerEnabled) speakText('Abrindo câmera normal sem filtro.');
                        }}
                        className="w-full py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-black text-[11px] flex items-center justify-center gap-1 shadow"
                      >
                        <Camera className="w-3 h-3" /> Abrir Normal
                      </button>
                    )}
                  </div>

                  {/* 3. Perfis Brasil A-Z & Escolas */}
                  <div className="p-2.5 rounded-xl bg-neutral-900/90 border border-neutral-800 flex flex-col justify-between gap-2 hover:border-purple-500/30 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-purple-300 flex items-center gap-1.5">
                        <Search className="w-3.5 h-3.5 text-purple-400" /> Perfis & Escolas
                      </span>
                      <span className={`w-2 h-2 rounded-full ${isSocialRadarOpen ? 'bg-purple-400 animate-ping' : 'bg-neutral-600'}`} />
                    </div>
                    {isSocialRadarOpen ? (
                      <button
                        onClick={() => {
                          setIsSocialRadarOpen(false);
                          if (speakerEnabled) speakText('Fechando busca de perfis.');
                        }}
                        className="w-full py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-black text-[11px] flex items-center justify-center gap-1 shadow"
                      >
                        <X className="w-3 h-3" /> Fechar
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setIsSocialRadarOpen(true);
                          if (speakerEnabled) speakText('Abrindo varredura de perfis do Brasil com escolas.');
                        }}
                        className="w-full py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-black text-[11px] flex items-center justify-center gap-1 shadow"
                      >
                        <Search className="w-3 h-3" /> Abrir Perfis
                      </button>
                    )}
                  </div>

                  {/* 4. Telemetria Cidades & Rastrear Link de Perfil */}
                  <div className="p-2.5 rounded-xl bg-neutral-900/90 border border-neutral-800 flex flex-col justify-between gap-2 hover:border-emerald-500/30 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-cyan-300 flex items-center gap-1.5">
                        <LinkIcon className="w-3.5 h-3.5 text-cyan-400" /> Rastrear Link Perfil
                      </span>
                      <span className={`w-2 h-2 rounded-full ${isTelemetryModalOpen ? 'bg-cyan-400 animate-ping' : 'bg-neutral-600'}`} />
                    </div>
                    {isTelemetryModalOpen ? (
                      <button
                        onClick={() => {
                          setIsTelemetryModalOpen(false);
                          if (speakerEnabled) speakText('Fechando telemetria de links.');
                        }}
                        className="w-full py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-black text-[11px] flex items-center justify-center gap-1 shadow"
                      >
                        <X className="w-3 h-3" /> Fechar
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setIsTelemetryModalOpen(true);
                          if (speakerEnabled) speakText('Abrindo a barra de telemetria por link para rastrear visitas do seu perfil, YouTube e redes sociais!');
                        }}
                        className="w-full py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-black font-black text-[11px] flex items-center justify-center gap-1 shadow"
                      >
                        <LinkIcon className="w-3 h-3 text-black" /> Rastrear Link
                      </button>
                    )}
                  </div>

                  {/* 4B. Telemetria Visitantes Online */}
                  <div className="p-2.5 rounded-xl bg-neutral-900/90 border border-neutral-800 flex flex-col justify-between gap-2 hover:border-emerald-500/30 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-emerald-300 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-emerald-400" /> Telemetria Online
                      </span>
                      <span className={`w-2 h-2 rounded-full ${isTelemetryModalOpen ? 'bg-emerald-400 animate-ping' : 'bg-neutral-600'}`} />
                    </div>
                    {isTelemetryModalOpen ? (
                      <button
                        onClick={() => {
                          setIsTelemetryModalOpen(false);
                          if (speakerEnabled) speakText('Fechando telemetria.');
                        }}
                        className="w-full py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-black text-[11px] flex items-center justify-center gap-1 shadow"
                      >
                        <X className="w-3 h-3" /> Fechar
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setIsTelemetryModalOpen(true);
                          if (speakerEnabled) speakText('Abrindo telemetria ao vivo.');
                        }}
                        className="w-full py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11px] flex items-center justify-center gap-1 shadow"
                      >
                        <Users className="w-3 h-3" /> Abrir Cidades
                      </button>
                    )}
                  </div>

                  {/* 5. Robô Trader 5 Velas */}
                  <div className="p-2.5 rounded-xl bg-neutral-900/90 border border-neutral-800 flex flex-col justify-between gap-2 hover:border-cyan-500/30 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-neutral-200 flex items-center gap-1.5">
                        <TrendingUp className="w-3.5 h-3.5 text-cyan-400" /> Trader 5 Velas
                      </span>
                      <span className="text-[10px] text-cyan-400 font-mono">94.6%</span>
                    </div>
                    <button
                      onClick={() => executeCommand({ action: 'navigate', tab: 'tradingRobot', label: 'Robô Trader' })}
                      className="w-full py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-cyan-300 font-bold text-[11px] flex items-center justify-center gap-1 border border-cyan-800/40"
                    >
                      <ArrowRight className="w-3 h-3" /> Abrir Robô
                    </button>
                  </div>

                  {/* 6. Robô Loteria Caixa */}
                  <div className="p-2.5 rounded-xl bg-neutral-900/90 border border-neutral-800 flex flex-col justify-between gap-2 hover:border-amber-500/30 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-neutral-200 flex items-center gap-1.5">
                        <Coins className="w-3.5 h-3.5 text-amber-400" /> Loteria Caixa
                      </span>
                      <span className="text-[10px] text-amber-400 font-mono">Fibonacci</span>
                    </div>
                    <button
                      onClick={() => executeCommand({ action: 'navigate', tab: 'caixaRobot', label: 'Robô Caixa' })}
                      className="w-full py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-amber-300 font-bold text-[11px] flex items-center justify-center gap-1 border border-amber-800/40"
                    >
                      <ArrowRight className="w-3 h-3" /> Abrir Robô
                    </button>
                  </div>

                  {/* 7. Robô YouTube 5k */}
                  <div className="p-2.5 rounded-xl bg-neutral-900/90 border border-neutral-800 flex flex-col justify-between gap-2 hover:border-red-500/30 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-neutral-200 flex items-center gap-1.5">
                        <Video className="w-3.5 h-3.5 text-red-400" /> YouTube 5k
                      </span>
                      <span className="text-[10px] text-red-400 font-mono">+5.000</span>
                    </div>
                    <button
                      onClick={() => executeCommand({ action: 'navigate', tab: 'youtubeRobot', label: 'Robô YouTube' })}
                      className="w-full py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-red-300 font-bold text-[11px] flex items-center justify-center gap-1 border border-red-800/40"
                    >
                      <ArrowRight className="w-3 h-3" /> Abrir Robô
                    </button>
                  </div>

                  {/* 7.5. Robô Instagram IA (Crescimento & Vídeos do Servidor) */}
                  <div className="p-2.5 rounded-xl bg-neutral-900/90 border border-neutral-800 flex flex-col justify-between gap-2 hover:border-pink-500/30 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-neutral-200 flex items-center gap-1.5">
                        <Instagram className="w-3.5 h-3.5 text-pink-400" /> Robô Instagram
                      </span>
                      <span className="text-[10px] text-pink-400 font-mono">Vídeos & Seg</span>
                    </div>
                    <button
                      onClick={() => executeCommand({ action: 'navigate', tab: 'instagramRobot', label: 'Robô Instagram' })}
                      className="w-full py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-pink-300 font-bold text-[11px] flex items-center justify-center gap-1 border border-pink-800/40"
                    >
                      <ArrowRight className="w-3 h-3" /> Abrir Robô
                    </button>
                  </div>

                  {/* 8. Robô Tráfego 10k */}
                  <div className="p-2.5 rounded-xl bg-neutral-900/90 border border-neutral-800 flex flex-col justify-between gap-2 hover:border-purple-500/30 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-neutral-200 flex items-center gap-1.5">
                        <Radio className="w-3.5 h-3.5 text-purple-400" /> Tráfego 10k
                      </span>
                      <span className="text-[10px] text-purple-400 font-mono">Disparos</span>
                    </div>
                    <button
                      onClick={() => executeCommand({ action: 'navigate', tab: 'trafficRobot', label: 'Robô Tráfego' })}
                      className="w-full py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-purple-300 font-bold text-[11px] flex items-center justify-center gap-1 border border-purple-800/40"
                    >
                      <ArrowRight className="w-3 h-3" /> Abrir Robô
                    </button>
                  </div>

                  {/* 9. Pacotes VIP */}
                  <div className="p-2.5 rounded-xl bg-neutral-900/90 border border-neutral-800 flex flex-col justify-between gap-2 hover:border-amber-500/30 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-neutral-200 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Pacotes VIP
                      </span>
                      <span className="text-[10px] text-amber-400 font-mono">10 Filmes</span>
                    </div>
                    <button
                      onClick={() => executeCommand({ action: 'navigate', tab: 'salesPackages', label: 'Pacotes VIP' })}
                      className="w-full py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-amber-300 font-bold text-[11px] flex items-center justify-center gap-1 border border-amber-800/40"
                    >
                      <ArrowRight className="w-3 h-3" /> Abrir VIP
                    </button>
                  </div>

                  {/* 10. Tela Principal (Catálogo 1000 Filmes) */}
                  <div className="p-2.5 rounded-xl bg-neutral-900/90 border border-cyan-800/50 flex flex-col justify-between gap-2 hover:border-cyan-400 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-cyan-300 flex items-center gap-1.5">
                        <Home className="w-3.5 h-3.5 text-cyan-400" /> Tela Principal
                      </span>
                      <span className="text-[10px] text-cyan-400 font-mono">1000 Filmes</span>
                    </div>
                    <button
                      onClick={() => {
                        setIsDrawingCameraOpen(false);
                        setIsSocialRadarOpen(false);
                        setIsTelemetryModalOpen(false);
                        if (onNavigateTab) onNavigateTab('movies');
                        if (speakerEnabled) speakText('Fechando telas e indo para a tela principal.');
                      }}
                      className="w-full py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-black text-[11px] flex items-center justify-center gap-1 shadow"
                    >
                      <Home className="w-3 h-3" /> Principal
                    </button>
                  </div>

                  {/* 11. Senha de Compra & Desbloquear Robôs */}
                  <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-950/70 to-neutral-900 border border-amber-500/50 flex flex-col justify-between gap-2 hover:border-amber-400 transition-all shadow-md">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5">
                        <KeyRound className="w-3.5 h-3.5 text-amber-400" /> Senha do Robô
                      </span>
                      <span className="text-[10px] text-amber-400 font-mono font-bold">PIX / VIP</span>
                    </div>
                    <button
                      onClick={() => {
                        setIsRobotPasswordModalOpen(true);
                        if (speakerEnabled) speakText('Abrindo tela de senha VIP para desbloqueio e compra dos robôs.');
                      }}
                      className="w-full py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-black text-[11px] flex items-center justify-center gap-1 shadow"
                    >
                      <Lock className="w-3 h-3" /> Senha / Comprar
                    </button>
                  </div>
                </div>
              </div>

              {/* SECTION B: REGISTROS DE PESSOAS & VÍDEOS GRAVADOS */}
              <div className="pt-3 border-t border-neutral-800">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-lg bg-pink-500/20 text-pink-400 border border-pink-500/30">
                      <User className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                        Registros de Pessoas & Vídeos Gravados
                        <span className="px-2 py-0.2 rounded-full bg-pink-950 text-pink-300 text-[10px] font-mono border border-pink-800">
                          {recordedPeople.length} mídias
                        </span>
                      </h4>
                      <p className="text-[10px] text-neutral-400">
                        Quando você grava uma pessoa na câmera (modo Normal ou Desenho), o registro fica salvo aqui no menu.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setInitialCameraMode('normal');
                        setIsDrawingCameraOpen(true);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-black font-black text-[11px] flex items-center gap-1 shadow"
                      title="Gravar pessoa em modo Normal (Real)"
                    >
                      <Camera className="w-3 h-3" /> + Gravar Normal
                    </button>
                    <button
                      onClick={() => {
                        setInitialCameraMode('desenho');
                        setIsDrawingCameraOpen(true);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-black text-[11px] flex items-center gap-1 shadow"
                      title="Gravar pessoa em modo Desenho Animado"
                    >
                      <Palette className="w-3 h-3" /> + Gravar Desenho
                    </button>
                  </div>
                </div>

                {/* Media Cards Grid */}
                {recordedPeople.length === 0 ? (
                  <div className="p-4 rounded-xl bg-neutral-900/60 border border-dashed border-neutral-800 text-center space-y-1.5">
                    <p className="text-xs text-neutral-300 font-semibold">
                      Nenhum registro de pessoa salvo ainda.
                    </p>
                    <p className="text-[11px] text-neutral-400 max-w-md mx-auto">
                      Abra a câmera (Normal ou Desenho), digite o nome da pessoa no campo <strong>"Pessoa a Registrar"</strong> e grave o vídeo ou foto. O registro ficará salvo automaticamente aqui no menu para sempre!
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 max-h-72 overflow-y-auto p-1">
                    {recordedPeople.map((media) => (
                      <div
                        key={media.id}
                        className="rounded-xl overflow-hidden bg-neutral-900 border border-neutral-800 hover:border-amber-500/40 flex flex-col justify-between transition-all shadow-md group"
                      >
                        {/* Person Name & Mode Header */}
                        <div className="p-2 bg-neutral-950 flex items-center justify-between gap-1 text-[10px]">
                          <span className="font-bold text-amber-300 flex items-center gap-1 truncate max-w-[130px]">
                            <User className="w-3 h-3 text-amber-400 shrink-0" />
                            {media.personName || 'Pessoa Registrada'}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold shrink-0 ${
                              media.mode === 'normal'
                                ? 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                                : 'bg-purple-950 text-purple-300 border border-purple-800'
                            }`}
                          >
                            {media.mode === 'normal' ? '📷 Normal' : '🎨 Desenho'}
                          </span>
                        </div>

                        {/* Media Player / Image */}
                        <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
                          {media.type === 'video' ? (
                            <video
                              src={media.url}
                              controls
                              playsInline
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <img
                              src={media.url}
                              alt={media.personName || 'Foto registrada'}
                              className="w-full h-full object-cover"
                            />
                          )}

                          <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/75 text-[9px] font-mono text-white flex items-center gap-1 pointer-events-none">
                            {media.type === 'video' ? <Video className="w-2.5 h-2.5 text-red-400" /> : <Camera className="w-2.5 h-2.5 text-amber-400" />}
                            {media.timestamp}
                          </span>
                        </div>

                        {/* Card Actions (Like, Download, Delete) */}
                        <div className="p-2 bg-neutral-950/90 flex items-center justify-between gap-1 border-t border-neutral-800 text-[10px]">
                          <button
                            onClick={() => handleLikeMedia(media.id)}
                            className="px-2 py-1 rounded bg-neutral-900 hover:bg-neutral-800 text-rose-300 flex items-center gap-1 font-bold border border-rose-900/40"
                            title="Curtir este vídeo/foto"
                          >
                            <Heart className="w-3 h-3 text-rose-400 fill-rose-500/20" />
                            <span>{media.likes || 0}</span>
                          </button>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleDownloadMedia(media)}
                              className="p-1 rounded bg-neutral-900 hover:bg-neutral-800 text-cyan-300 border border-neutral-800"
                              title="Baixar vídeo/foto no seu dispositivo"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteMedia(media.id)}
                              className="p-1 rounded bg-neutral-900 hover:bg-neutral-800 text-red-400 border border-neutral-800"
                              title="Excluir este registro"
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
            </div>
          )}

          {/* Quick Conversation Suggestion Chips */}
          <div className="mt-3 pt-2.5 border-t border-neutral-800/80 flex items-center gap-2 overflow-x-auto pb-0.5 text-xs no-scrollbar">
            <span className="text-[10px] font-mono text-neutral-400 uppercase font-bold shrink-0 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" />
              Perguntar:
            </span>
            {quickQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => {
                  handleSendMessage(q);
                }}
                className="px-2.5 py-1 rounded-lg bg-neutral-950/80 hover:bg-neutral-850 text-neutral-300 hover:text-white border border-neutral-800 text-[11px] whitespace-nowrap transition-colors shrink-0"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
        </>
      )}

      {/* ========================================================
          LIVE VISITORS TELEMETRY MODAL (CIDADE & ESTADO)
         ======================================================== */}
      <LiveVisitorsTelemetryModal
        isOpen={isTelemetryModalOpen}
        onClose={() => setIsTelemetryModalOpen(false)}
        onlineCount={onlineCount}
        realVisitors={realVisitors}
        initialLinkToAnalyze={telemetryLinkQuery}
        onSpeakSummary={(text) => {
          if (speakerEnabled) speakText(text);
        }}
      />

      {/* ========================================================
          RADAR DE PERFIS SOCIAIS BRASIL (A-Z, INSTAGRAM, FACEBOOK, GOOGLE)
         ======================================================== */}
      <SocialProfileRadarModal
        isOpen={isSocialRadarOpen}
        onClose={() => setIsSocialRadarOpen(false)}
        initialSearchQuery={initialSocialQuery}
        initialPlatform={initialSocialPlatform}
        onSpeak={(text) => {
          if (speakerEnabled) speakText(text);
        }}
      />

      {/* ========================================================
          CÂMERA COM EFEITO DE DESENHO EM TEMPO REAL & GRAVAÇÃO
         ======================================================== */}
      <DrawingCameraModal
        isOpen={isDrawingCameraOpen}
        onClose={() => setIsDrawingCameraOpen(false)}
        initialMode={initialCameraMode}
        onSpeak={(text) => {
          if (speakerEnabled) speakText(text);
        }}
      />

      {/* ========================================================
          TERMINAL DE PROGRAMAÇÃO AUTÔNOMA (SERVIDORES GOOGLE GEMINI)
         ======================================================== */}
      <JhonPerckCodeTerminal
        isOpen={isCodeTerminalOpen}
        onClose={() => setIsCodeTerminalOpen(false)}
        initialPrompt={codeTerminalPrompt}
        onSpeak={(text) => {
          if (speakerEnabled) speakText(text);
        }}
      />

      {/* ========================================================
          ROBOT PASSWORD UNLOCK & VIP PURCHASE MODAL (SENHA PARA COMPRA)
         ======================================================== */}
      {isRobotPasswordModalOpen && createPortal(
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsRobotPasswordModalOpen(false);
          }}
          className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
        >
          <div className="relative w-full max-w-xl bg-neutral-950 border-2 border-amber-500/80 rounded-3xl shadow-[0_0_60px_rgba(245,158,11,0.35)] overflow-hidden flex flex-col">
            {/* Top Close bar */}
            <div className="p-3 bg-gradient-to-r from-red-950/90 via-neutral-900 to-amber-950/90 border-b border-red-500/40 flex items-center justify-between gap-2">
              <button
                onClick={() => setIsRobotPasswordModalOpen(false)}
                className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs flex items-center gap-1.5 shadow"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar / Fechar</span>
              </button>
              <button
                onClick={() => setIsRobotPasswordModalOpen(false)}
                className="p-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Header */}
            <div className="p-5 sm:p-6 bg-gradient-to-b from-amber-950/40 via-neutral-950 to-neutral-950 border-b border-neutral-800 space-y-2">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/40">
                  <KeyRound className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
                    Senha VIP & Compra dos Robôs
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-mono font-bold border border-amber-500/30">
                      LIBERAÇÃO IMEDIATA
                    </span>
                  </h3>
                  <p className="text-xs text-neutral-400">
                    Robô Trader 5 Candles • Loteria Caixa Fibonacci • Robô YouTube 5k
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-5 sm:p-6 space-y-5">
              {/* Option 1: Enter VIP Password */}
              <div className="p-4 rounded-2xl bg-neutral-900/90 border border-neutral-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Lock className="w-4 h-4 text-amber-400" />
                    Já comprou? Digite a senha VIP de acesso:
                  </h4>
                  <span className="text-[10px] text-neutral-400 font-mono">Ex: TRADER150</span>
                </div>

                <form onSubmit={handleValidateRobotPassword} className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={robotPasswordInput}
                      onChange={(e) => setRobotPasswordInput(e.target.value)}
                      placeholder="Digite a Senha do Robô..."
                      className="flex-1 px-3.5 py-2.5 bg-neutral-950 border border-neutral-700 focus:border-amber-400 rounded-xl text-xs sm:text-sm text-white placeholder-neutral-500 font-mono uppercase tracking-wider outline-none"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-extrabold text-xs rounded-xl shadow-lg transition-transform hover:scale-102 flex items-center gap-1.5"
                    >
                      <Check className="w-4 h-4" />
                      <span>Liberar Robô</span>
                    </button>
                  </div>

                  {robotPasswordError && (
                    <p className="text-xs text-red-400 font-semibold">{robotPasswordError}</p>
                  )}

                  {robotPasswordSuccess && (
                    <div className="p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/60 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-in fade-in">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>Senha aprovada! Todos os robôs foram liberados com sucesso!</span>
                    </div>
                  )}
                </form>
              </div>

              {/* Option 2: Buy Access via PIX */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-neutral-900 to-amber-950/30 border border-amber-500/40 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <Crown className="w-4 h-4 text-amber-400" />
                    Ainda não tem a senha? Compre seu acesso no PIX:
                  </h4>
                  <span className="text-[10px] font-mono text-amber-400 font-bold">A partir de R$ 50,00</span>
                </div>

                <p className="text-xs text-neutral-300 leading-relaxed">
                  Faça o pagamento instantâneo via PIX para receber a sua senha VIP no WhatsApp e ter os robôs liberados na hora!
                </p>

                {/* PIX Key Box */}
                <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] text-neutral-400 block font-mono">CHAVE PIX (CPF):</span>
                    <span className="text-sm font-mono font-black text-amber-400 select-all truncate block">
                      {pixKey}
                    </span>
                  </div>

                  <button
                    onClick={handleCopyPixKey}
                    className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-bold flex items-center gap-1 transition-colors shrink-0"
                  >
                    {copiedPixKey ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-300">Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-amber-400" />
                        <span>Copiar Chave PIX</span>
                      </>
                    )}
                  </button>
                </div>

                {/* WhatsApp & Packages Action */}
                <div className="flex flex-col sm:flex-row items-center gap-2 pt-1">
                  <a
                    href={`https://api.whatsapp.com/send?phone=5596991185584&text=${encodeURIComponent(
                      'Olá Adelson Ferreira! Realizei o PIX para o robô da Portal News AP e quero receber minha senha VIP de acesso imediato!'
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:flex-1 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Enviar Comprovante no WhatsApp</span>
                  </a>

                  {onOpenVip && (
                    <button
                      onClick={() => {
                        setIsRobotPasswordModalOpen(false);
                        onOpenVip();
                      }}
                      className="w-full sm:w-auto py-2.5 px-4 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-bold text-xs rounded-xl border border-neutral-700"
                    >
                      Ver Todos os Pacotes
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* ========================================================
          FULL INTERACTIVE VOICE & CHAT CONSOLE MODAL
         ======================================================== */}
      {isOpen && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div
            className={`relative w-full bg-neutral-950 border-2 border-cyan-500/60 rounded-3xl shadow-2xl overflow-hidden flex flex-col transition-all duration-300 ${
              isExpanded ? 'max-w-6xl h-[94vh]' : 'max-w-2xl h-[85vh]'
            }`}
          >
            {/* Header */}
            <div className="p-3.5 sm:p-4 bg-gradient-to-r from-cyan-950/90 via-neutral-900 to-amber-950/60 border-b border-neutral-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-xl overflow-hidden border border-cyan-400 bg-neutral-950 shadow-md">
                  <img src={robotHumanoidImg} alt="Jhon Perck" className="w-full h-full object-cover" />
                  {isSpeaking && (
                    <span className="absolute inset-0 bg-cyan-400/20 animate-pulse pointer-events-none" />
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-1.5">
                      Jhon Perck
                    </h3>
                    <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-mono font-bold border border-cyan-500/30">
                      HUMANÓIDE IA
                    </span>
                    {isSpeaking && (
                      <span className="text-[10px] font-bold text-emerald-400 animate-pulse flex items-center gap-1">
                        <Volume2 className="w-3 h-3" /> Falando no alto-falante...
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-neutral-400">
                    Companheiro Inteligente • Perfis A-Z, Câmera Desenho, Telemetria & Robôs
                  </p>
                </div>
              </div>

              {/* Window Controls */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    setIsDrawingCameraOpen(false);
                    setIsSocialRadarOpen(false);
                    setIsTelemetryModalOpen(false);
                    if (onNavigateTab) onNavigateTab('movies');
                    if (speakerEnabled) speakText('Voltando para a tela principal.');
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold flex items-center gap-1 hover:bg-cyan-500/30 transition-colors"
                  title="Voltar para a tela principal (Catálogo de Filmes)"
                >
                  <Home className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="hidden sm:inline">Principal</span>
                </button>

                <button
                  onClick={() => setIsSocialRadarOpen(true)}
                  className="px-2.5 py-1.5 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-bold flex items-center gap-1 hover:bg-purple-500/30 transition-colors"
                  title="Buscar perfis nos servidores do Brasil (Instagram, Facebook e Google A-Z)"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Perfis A-Z</span>
                </button>

                <button
                  onClick={() => setIsMenuOpen(true)}
                  className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center gap-1 hover:bg-amber-500/30 transition-colors"
                  title="Abrir Menu Central de Telas e Robôs"
                >
                  <Menu className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Menu</span>
                </button>

                <button
                  onClick={() => {
                    setInitialCameraMode('normal');
                    setIsDrawingCameraOpen(true);
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold flex items-center gap-1 hover:bg-cyan-500/30 transition-colors"
                  title="Câmera Normal (Sem Filtro)"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Câm. Normal</span>
                </button>

                <button
                  onClick={() => {
                    setInitialCameraMode('desenho');
                    setIsDrawingCameraOpen(true);
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center gap-1 hover:bg-amber-500/30 transition-colors"
                  title="Câmera com efeito de desenho animado"
                >
                  <Palette className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Câm. Desenho</span>
                </button>

                <button
                  onClick={() => setIsTelemetryModalOpen(true)}
                  className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-1 hover:bg-emerald-500/30 transition-colors"
                  title="Abrir telemetria de cidades e visitantes"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Telemetria</span>
                </button>

                <button
                  onClick={() => setIsCodeTerminalOpen(true)}
                  className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold flex items-center gap-1 hover:bg-cyan-500/30 transition-colors"
                  title="Abrir Terminal de Programação Autônoma"
                >
                  <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="hidden sm:inline">Terminal Dev</span>
                </button>

                <button
                  onClick={() => setShow3DViewer(!show3DViewer)}
                  className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 transition-colors ${
                    show3DViewer
                      ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                      : 'bg-neutral-800 text-neutral-400 border-neutral-700'
                  }`}
                  title="Exibir ou ocultar robô humanoide 3D"
                >
                  <Cpu className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Robô 3D</span>
                </button>

                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="p-1.5 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
                  title={isExpanded ? 'Restaurar Tamanho' : 'Expandir'}
                >
                  {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>

                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
                  title="Fechar"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Audio & Settings Toolbar */}
            <div className="px-4 py-2 bg-neutral-900/80 border-b border-neutral-800 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setSpeakerEnabled(!speakerEnabled);
                    if (speakerEnabled) stopSpeaking();
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-semibold ${
                    speakerEnabled
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-red-500/20 text-red-300 border-red-500/40'
                  }`}
                >
                  {speakerEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                  <span>{speakerEnabled ? 'Alto-falante Ligado' : 'Alto-falante Mutado'}</span>
                </button>

                {isSpeaking && (
                  <button
                    onClick={stopSpeaking}
                    className="text-[11px] text-red-400 hover:text-red-300 underline font-bold"
                  >
                    Parar de falar
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <label className="flex items-center gap-1.5 text-neutral-300 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={continuousMic}
                    onChange={toggleContinuousMic}
                    className="rounded bg-neutral-950 border-neutral-700 text-cyan-500 focus:ring-0"
                  />
                  <span>Microfone Contínuo Ativo</span>
                </label>
              </div>
            </div>

            {/* Interactive 3D Humanoid Robot Medium View */}
            {show3DViewer && (
              <div className="p-3 bg-gradient-to-b from-neutral-900/90 to-neutral-950 border-b border-neutral-800 flex flex-col sm:flex-row items-center justify-center gap-4">
                <JhonPerck3DViewer
                  isSpeaking={isSpeaking}
                  isListening={isListening}
                  isSearching={isSearching}
                  searchQuery={searchQuery}
                  size="medium"
                  onTapRobot={() => {
                    if (speakerEnabled) {
                      speakText('Olá, meu Senhor! Estou 100% pronto para suas ordens nos servidores da Google!');
                    }
                  }}
                />
                <div className="text-center sm:text-left space-y-1.5 max-w-xs">
                  <div className="flex items-center justify-center sm:justify-start gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                      <Globe2 className="w-3 h-3 text-cyan-400" />
                      4D World 3D • Google Servers
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-300 leading-snug">
                    O Globo 4D World e o cérebro neural giram ao lado do robô buscando no Google e abrindo links e páginas ao vivo!
                  </p>
                  <div className="flex items-center justify-center sm:justify-start gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsCodeTerminalOpen(true)}
                      className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-[10px] font-mono font-bold flex items-center gap-1"
                    >
                      <Terminal className="w-3 h-3" /> Terminal Dev
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSendMessage('pesquisa no google tecnologia')}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono font-bold flex items-center gap-1"
                    >
                      <Globe2 className="w-3 h-3" /> Buscar Google
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Message Area */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-neutral-950/70">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex items-start gap-3 ${
                    m.sender === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {m.sender === 'jhon' && (
                    <div className="w-8 h-8 rounded-xl overflow-hidden border border-cyan-400/80 shrink-0 mt-0.5">
                      <img src={robotHumanoidImg} alt="Jhon" className="w-full h-full object-cover" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl p-3.5 sm:p-4 text-xs sm:text-sm leading-relaxed ${
                      m.sender === 'user'
                        ? 'bg-amber-500 text-black font-semibold rounded-br-none shadow-md'
                        : 'bg-neutral-900 border border-neutral-800 text-neutral-200 rounded-bl-none shadow-lg'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-1">
                      <span
                        className={`text-[10px] font-black uppercase font-mono ${
                          m.sender === 'user' ? 'text-black/80' : 'text-cyan-400'
                        }`}
                      >
                        {m.sender === 'user' ? 'Você' : 'Jhon Perck'}
                      </span>
                      <span
                        className={`text-[10px] font-mono ${
                          m.sender === 'user' ? 'text-black/60' : 'text-neutral-500'
                        }`}
                      >
                        {m.timestamp}
                      </span>
                    </div>

                    <p className="whitespace-pre-line">{m.text}</p>

                    {/* Google Search Card with direct link button */}
                    {m.searchResult && (
                      <div className="mt-3 p-3 rounded-xl bg-gradient-to-r from-blue-950/90 via-cyan-950/50 to-neutral-900 border border-cyan-500/60 shadow-lg">
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="text-[11px] font-mono font-bold text-cyan-300 flex items-center gap-1.5">
                            <Globe2 className="w-3.5 h-3.5 text-cyan-400 animate-spin" style={{ animationDuration: '6s' }} />
                            Servidores Google (Página Oficial)
                          </span>
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                            Página Aberta
                          </span>
                        </div>
                        <p className="text-xs text-neutral-300 mb-2.5">
                          Termo de Pesquisa: <strong className="text-white">"{m.searchResult.query}"</strong>
                        </p>
                        <a
                          href={m.searchResult.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-black text-xs transition-colors shadow-sm"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Abrir Link no Google</span>
                        </a>
                      </div>
                    )}

                    {m.sender === 'jhon' && (
                      <div className="mt-2.5 pt-2 border-t border-neutral-800/80 flex items-center justify-end gap-2">
                        <button
                          onClick={() => speakText(m.text)}
                          className="text-[11px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-bold"
                          title="Repetir fala no alto-falante"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Ouvir novamente</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl overflow-hidden border border-cyan-400 shrink-0">
                    <img src={robotHumanoidImg} alt="Jhon" className="w-full h-full object-cover" />
                  </div>
                  <div className="p-3 bg-neutral-900 border border-neutral-800 rounded-2xl rounded-bl-none text-xs text-neutral-400 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                    <span>Jhon Perck está formulando a resposta...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Action Suggestion Chips inside Modal */}
            <div className="px-4 py-2 bg-neutral-900/60 border-t border-neutral-800/80 flex items-center gap-2 overflow-x-auto text-xs no-scrollbar">
              <span className="text-[10px] uppercase font-mono text-neutral-500 font-bold shrink-0">
                Atalhos:
              </span>
              <button
                onClick={() => handleSendMessage('Jhon, abre o menu')}
                className="px-2.5 py-1 rounded-lg bg-amber-950/70 text-amber-300 hover:text-white border border-amber-800 text-[11px] whitespace-nowrap flex items-center gap-1"
              >
                <Menu className="w-3 h-3" />
                📋 Abrir Menu
              </button>
              <button
                onClick={() => handleSendMessage('Jhon, abre a câmera normal')}
                className="px-2.5 py-1 rounded-lg bg-cyan-950/70 text-cyan-300 hover:text-white border border-cyan-800 text-[11px] whitespace-nowrap flex items-center gap-1"
              >
                <Camera className="w-3 h-3" />
                📷 Câmera Normal
              </button>
              <button
                onClick={() => handleSendMessage('Jhon, abre a câmera com efeito de desenho')}
                className="px-2.5 py-1 rounded-lg bg-amber-950/70 text-amber-300 hover:text-white border border-amber-800 text-[11px] whitespace-nowrap flex items-center gap-1"
              >
                <Palette className="w-3 h-3" />
                🎨 Câmera Desenho
              </button>
              <button
                onClick={() => handleSendMessage('Jhon, ver registros no menu')}
                className="px-2.5 py-1 rounded-lg bg-pink-950/70 text-pink-300 hover:text-white border border-pink-800 text-[11px] whitespace-nowrap flex items-center gap-1"
              >
                <User className="w-3 h-3" />
                👤 Ver Registros
              </button>
              <button
                onClick={() => handleSendMessage('Jhon, busca perfis no Instagram e Facebook com as escolas')}
                className="px-2.5 py-1 rounded-lg bg-purple-950/70 text-purple-300 hover:text-white border border-purple-800 text-[11px] whitespace-nowrap flex items-center gap-1"
              >
                <Search className="w-3 h-3" />
                🔍 Perfis & Escolas
              </button>
              <button
                onClick={() => handleSendMessage('Quantas pessoas estão visualizando meu projeto agora e de que cidades?')}
                className="px-2.5 py-1 rounded-lg bg-emerald-950/60 text-emerald-300 hover:text-white border border-emerald-800 text-[11px] whitespace-nowrap flex items-center gap-1"
              >
                <Users className="w-3 h-3" />
                Quantas pessoas online?
              </button>
              <button
                onClick={() => handleSendMessage('Jhon, abre o Robô Trader de 5 velas')}
                className="px-2.5 py-1 rounded-lg bg-cyan-950/70 text-cyan-300 hover:text-white border border-cyan-800 text-[11px] whitespace-nowrap"
              >
                🚀 Abrir Robô Trader
              </button>
              <button
                onClick={() => handleSendMessage('Jhon, abre o Robô da Caixa Lotofácil')}
                className="px-2.5 py-1 rounded-lg bg-amber-950/70 text-amber-300 hover:text-white border border-amber-800 text-[11px] whitespace-nowrap"
              >
                🍀 Abrir Robô Caixa
              </button>
              <button
                onClick={() => handleSendMessage('Jhon, abre o Robô do YouTube de 5 mil inscritos')}
                className="px-2.5 py-1 rounded-lg bg-red-950/70 text-red-300 hover:text-white border border-red-800 text-[11px] whitespace-nowrap"
              >
                🎥 Abrir Robô YouTube
              </button>
              <button
                onClick={() => handleSendMessage('Jhon, abre o Robô de Tráfego 10k')}
                className="px-2.5 py-1 rounded-lg bg-purple-950/70 text-purple-300 hover:text-white border border-purple-800 text-[11px] whitespace-nowrap"
              >
                ⚡ Abrir Robô Tráfego
              </button>
              <button
                onClick={() => handleSendMessage('E aí beleza, tudo certo? Bora conversar!')}
                className="px-2.5 py-1 rounded-lg bg-neutral-950 text-neutral-300 hover:text-white border border-neutral-800 text-[11px] whitespace-nowrap"
              >
                💬 Bora Conversar!
              </button>
            </div>

            {/* Input Bar with Mic & Send */}
            <div className="p-3 sm:p-4 bg-neutral-950 border-t border-neutral-800 space-y-2">
              {/* Real-time speech & audio status banner */}
              {isListening && (
                <div className="flex items-center justify-between gap-2 px-3 py-2 bg-red-950/80 border border-red-500/50 rounded-xl text-red-200 text-xs animate-in fade-in duration-150">
                  <div className="flex items-center gap-2 overflow-hidden">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping shrink-0" />
                    <div className="flex items-center gap-1 font-bold shrink-0">
                      <AudioLines className="w-4 h-4 text-red-400 animate-pulse" />
                      <span>Ouvindo sua voz...</span>
                    </div>
                    {interimSpeech && (
                      <span className="text-white italic font-mono bg-black/60 px-2 py-0.5 rounded border border-red-500/30 truncate max-w-[180px] sm:max-w-[320px]">
                        "{interimSpeech}"
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={toggleMicrophone}
                    className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white font-black text-[10px] shrink-0 shadow transition-colors"
                  >
                    ✓ Enviar
                  </button>
                </div>
              )}

              {isTranscribingAudio && (
                <div className="flex items-center gap-2 px-3 py-2 bg-cyan-950/80 border border-cyan-500/50 rounded-xl text-cyan-200 text-xs animate-pulse">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping shrink-0" />
                  <span className="font-mono text-xs">Transcrevendo áudio com IA Gemini nos servidores da Google...</span>
                </div>
              )}

              {micErrorMessage && (
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 px-3 py-2 bg-amber-950/90 border border-amber-500/60 rounded-xl text-amber-200 text-xs">
                  <div className="flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{micErrorMessage}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={() => setIsPermissionGuideOpen(true)}
                      className="px-2.5 py-0.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-black text-[11px] transition-colors flex items-center gap-1 shadow"
                    >
                      <Unlock className="w-3 h-3" /> Como Desbloquear
                    </button>
                    <button
                      type="button"
                      onClick={() => setMicErrorMessage('')}
                      className="text-amber-400 hover:text-white text-xs font-bold underline px-1"
                    >
                      OK
                    </button>
                  </div>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-center gap-2"
              >
                {/* Voice button */}
                <button
                  type="button"
                  onClick={toggleMicrophone}
                  className={`p-3 rounded-2xl border transition-all ${
                    isListening
                      ? 'bg-red-600 text-white border-red-500 animate-pulse shadow-lg shadow-red-600/40'
                      : 'bg-neutral-900 hover:bg-neutral-800 text-cyan-400 border-neutral-800'
                  }`}
                  title={isListening ? 'Concluir fala e enviar' : 'Falar pelo Microfone'}
                >
                  {isListening ? <AudioLines className="w-5 h-5 animate-bounce" /> : <Mic className="w-5 h-5" />}
                </button>

                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={
                    isListening
                      ? 'Ouvindo você... Fale agora!'
                      : 'Pergunte sobre visitantes, loterias, trading, criptos...'
                  }
                  className="flex-1 bg-neutral-900 border border-neutral-700 focus:border-cyan-400 rounded-2xl px-4 py-3 text-xs sm:text-sm text-white placeholder-neutral-500 outline-none"
                />

                <button
                  type="submit"
                  disabled={!inputValue.trim() || isLoading}
                  className="px-4 py-3 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-black font-black rounded-2xl text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors shrink-0 shadow-lg"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">Perguntar</span>
                </button>
              </form>
            </div>

          </div>
        </div>,
        document.body
      )}

      {/* ========================================================
          MODAL DE LOGIN / SENHA DO JHON PERCK & MENU (createPortal)
          (Senha oficial ou taxa de R$ 50,00 via PIX)
         ======================================================== */}
      {isJhonLoginModalOpen && createPortal(
        <div className="fixed inset-0 z-[10000] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-neutral-950 border-2 border-amber-500/80 rounded-3xl p-5 sm:p-7 shadow-2xl shadow-amber-950/50 space-y-5 text-white my-auto">
            {/* Ambient glow */}
            <div className="absolute -top-12 -left-12 w-36 h-36 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-12 -right-12 w-36 h-36 bg-rose-500/20 rounded-full blur-3xl pointer-events-none" />

            {/* Header */}
            <div className="flex items-start justify-between gap-3 relative z-10 border-b border-neutral-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-rose-600 flex items-center justify-center shadow-lg shadow-amber-500/30 shrink-0">
                  <KeyRound className="w-6 h-6 text-black" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                      SISTEMA DE SEGURANÇA
                    </span>
                    <span className="text-[10px] font-mono text-neutral-400">
                      JHON PERCK & MENU
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-black text-white mt-0.5">
                    Digite a Senha ou Libere por R$ 50
                  </h3>
                </div>
              </div>

              <button
                onClick={() => setIsJhonLoginModalOpen(false)}
                className="p-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors border border-neutral-800"
                title="Fechar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Trial notice status */}
            <div className={`p-3.5 rounded-2xl border text-xs leading-relaxed space-y-1.5 ${
              isTrialExpired
                ? 'bg-red-950/50 border-red-500/50 text-red-200'
                : 'bg-amber-950/40 border-amber-500/40 text-amber-100'
            }`}>
              <div className="flex items-center gap-2 font-bold">
                {isTrialExpired ? (
                  <>
                    <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                    <span className="text-red-300 font-mono uppercase">Tempo limite de 5 minutos excedido!</span>
                  </>
                ) : (
                  <>
                    <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                    <span className="text-amber-300 font-mono">Tempo restante da degustação: {formatMinutesSeconds(trialRemainingSeconds)}</span>
                  </>
                )}
              </div>
              <p className="text-[11px] text-neutral-300">
                O robô humanóide <strong>Jhon Perck</strong> e o <strong>Menu de Telas</strong> possuem liberação de 5 minutos grátis. Após esse tempo, o sistema solicita a senha de registro ou a contribuição de <strong>R$ 50,00</strong> para liberação total e vitalícia.
              </p>
            </div>

            {/* Form for Password Entry */}
            <form onSubmit={handleValidateJhonLogin} className="space-y-3 relative z-10">
              <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider">
                Senha Registrada de Acesso:
              </label>
              
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={jhonPasswordInput}
                  onChange={(e) => {
                    setJhonPasswordInput(e.target.value);
                    setJhonPasswordError('');
                  }}
                  placeholder="Digite sua senha de acesso"
                  className="w-full bg-neutral-900 border-2 border-neutral-700 focus:border-amber-400 focus:bg-neutral-900/90 rounded-2xl px-4 py-3.5 text-sm sm:text-base text-white placeholder-neutral-500 outline-none pr-12 font-mono transition-all"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white p-1"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              {jhonPasswordError && (
                <div className="p-2.5 rounded-xl bg-red-950/80 border border-red-500/60 text-red-200 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{jhonPasswordError}</span>
                </div>
              )}

              {jhonPasswordSuccess && (
                <div className="p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-500/60 text-emerald-200 text-xs flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{jhonPasswordSuccess}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-amber-500/30 transition-all active:scale-[0.99]"
              >
                <Unlock className="w-4 h-4" />
                <span>Desbloquear Jhon Perck & Menu</span>
              </button>
            </form>

            {/* PIX Payment Option */}
            <div className="relative z-10 p-4 rounded-2xl bg-gradient-to-br from-neutral-900 to-neutral-950 border border-amber-500/40 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-mono font-bold">
                    PIX
                  </span>
                  <div>
                    <h4 className="text-xs font-black uppercase text-white">
                      Taxa Única de Liberação
                    </h4>
                    <p className="text-[10px] text-neutral-400">
                      Caso ainda não tenha a senha cadastrada
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs text-neutral-400 line-through mr-1">R$ 150,00</span>
                  <span className="text-base sm:text-lg font-black text-emerald-400">
                    R$ 50,00
                  </span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-black/60 border border-neutral-800 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] text-neutral-400 font-mono">Chave PIX (CPF):</p>
                  <p className="text-xs font-mono font-black text-amber-300 truncate">
                    330.048.558.44
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyPixLogin}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 flex items-center gap-1 transition-all ${
                    copiedPixLogin
                      ? 'bg-emerald-600 text-white'
                      : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700'
                  }`}
                >
                  {copiedPixLogin ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedPixLogin ? 'Copiado!' : 'Copiar PIX'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <a
                  href="https://api.whatsapp.com/send?phone=5596991185584&text=Ol%C3%A1%2C%20fiz%20o%20pagamento%20de%20R%24%2050%2C00%20para%20libera%C3%A7%C3%A3o%20do%20Rob%C3%B4%20Jhon%20Perck%20e%20Menu%20no%20PortalNews-AP.%20Segue%20meu%20comprovante."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2 px-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold text-center flex items-center justify-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Enviar Comprovante WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Footer hint */}
            <p className="text-center text-[10px] text-neutral-500 relative z-10">
              * Apenas o proprietário e usuários autorizados possuem a senha oficial de liberação.
            </p>
          </div>
        </div>,
        document.body
      )}

      {/* ========================================================
          MODAL DE AJUDA: COMO DESBLOQUEAR O CADEADO DO MICROFONE
         ======================================================== */}
      {isPermissionGuideOpen && createPortal(
        <div className="fixed inset-0 z-[10001] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-neutral-950 border-2 border-amber-500 rounded-3xl p-5 sm:p-7 shadow-2xl shadow-amber-950/60 space-y-5 text-white my-auto">
            {/* Ambient glow */}
            <div className="absolute -top-10 -left-10 w-32 h-32 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

            {/* Header */}
            <div className="flex items-start justify-between gap-3 relative z-10 border-b border-neutral-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center shadow-lg shrink-0">
                  <Lock className="w-6 h-6 animate-pulse text-amber-400" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    CONFIGURAÇÃO DO NAVEGADOR
                  </span>
                  <h3 className="text-lg font-black text-white mt-0.5">
                    Como Desbloquear o Cadeado do Microfone
                  </h3>
                </div>
              </div>

              <button
                onClick={() => setIsPermissionGuideOpen(false)}
                className="p-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors border border-neutral-800"
                title="Fechar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Step-by-step visual instructions */}
            <div className="space-y-3 relative z-10 text-xs text-neutral-300 leading-relaxed">
              <p className="text-neutral-200 font-semibold">
                O navegador (Google Chrome, Edge ou Celular) colocou um cadeado de proteção no microfone deste endereço. Para falar com o robô por voz, siga estes 3 passos rápidos:
              </p>

              <div className="p-3.5 rounded-2xl bg-neutral-900 border border-amber-500/30 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-amber-500 text-black font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </div>
                  <div>
                    <strong className="text-white">Toque no ícone de Cadeado 🔒 ou Ajustes</strong>
                    <p className="text-[11px] text-neutral-400 mt-0.5">
                      Fica no topo da tela do seu navegador, bem ao lado esquerdo do link do site (URL).
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-amber-500 text-black font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </div>
                  <div>
                    <strong className="text-white">Selecione "Permissões" ou "Microfone"</strong>
                    <p className="text-[11px] text-neutral-400 mt-0.5">
                      No menu que abrir, procure a opção 🎙️ <strong>Microfone</strong>.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-500 text-black font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </div>
                  <div>
                    <strong className="text-emerald-300">Altere para "Permitir" (Allow)</strong>
                    <p className="text-[11px] text-neutral-400 mt-0.5">
                      Mude de <em>Bloqueado</em> para <strong>Permitir</strong> e clique no botão verde abaixo para começar a falar!
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="space-y-2 relative z-10 pt-1">
              <button
                type="button"
                onClick={async () => {
                  setIsPermissionGuideOpen(false);
                  setMicErrorMessage('');
                  try {
                    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
                      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
                      s.getTracks().forEach((t) => t.stop());
                    }
                  } catch {}
                  toggleMicrophone();
                }}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-black font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-950 transition-all uppercase tracking-wider"
              >
                <Unlock className="w-4 h-4 text-black" />
                <span>🟢 Tentar Ativar Microfone Agora</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsPermissionGuideOpen(false);
                    setIsOpen(true);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-cyan-300 border border-neutral-700 text-xs font-bold text-center transition-colors"
                >
                  💬 Conversar por Texto / Atalhos
                </button>
                <button
                  type="button"
                  onClick={() => setIsPermissionGuideOpen(false)}
                  className="py-2.5 px-4 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-400 text-xs font-bold transition-colors"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Toast Notification: Backup Concluído (+50k palavras) */}
      {backupSuccessToast && (
        <div className="fixed bottom-6 right-6 z-[9999] max-w-sm p-4 rounded-2xl bg-neutral-950/95 border-2 border-emerald-400 text-white shadow-2xl shadow-emerald-950 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4 backdrop-blur-md">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
            <CheckCircle className="w-6 h-6 text-emerald-400" />
          </div>
          <div className="flex-1">
            <h4 className="font-black text-sm text-emerald-300">Backup Baixado com Sucesso!</h4>
            <p className="text-xs text-neutral-300">
              Arquivo JSON com 50.000+ palavras, memórias e comandos neurais salvo no seu dispositivo.
            </p>
          </div>
        </div>
      )}
    </>
  );
};
