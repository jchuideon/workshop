import { useState, useEffect, useCallback, useRef } from 'react';
import type { SpeechRecognitionState } from '../types';

// Minimal Web Speech API types (not always in TS DOM lib)
interface ISpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: ((event: ISpeechRecognitionEvent) => void) | null;
  onerror: ((event: ISpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}
interface ISpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}
interface ISpeechRecognitionErrorEvent extends Event {
  error: string;
}
interface SpeechRecognitionCtor {
  new (): ISpeechRecognition;
}

const SpeechRecognitionAPI: SpeechRecognitionCtor | null =
  ((window as unknown as Record<string, unknown>).SpeechRecognition as SpeechRecognitionCtor | undefined) ??
  ((window as unknown as Record<string, unknown>).webkitSpeechRecognition as SpeechRecognitionCtor | undefined) ??
  null;

const MAX_RETRIES = 3;
const BACKOFF_DELAYS = [1000, 2000, 4000];

export function useSpeechRecognition() {
  const [state, setState] = useState<SpeechRecognitionState>({
    isSupported: !!SpeechRecognitionAPI,
    isListening: false,
    transcript: '',
    interimTranscript: '',
    error: null,
  });

  const recognitionRef = useRef<ISpeechRecognition | null>(null);
  const onResultCallback = useRef<((transcript: string) => void) | null>(null);
  const mounted = useRef(true);
  const retryCount = useRef(0);
  const retryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isListeningRef = useRef(false);

  useEffect(() => {
    mounted.current = true;
    if (!SpeechRecognitionAPI) return;

    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: ISpeechRecognitionEvent) => {
      if (!mounted.current) return;
      retryCount.current = 0;
      let interim = '';
      let final = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) final += result[0].transcript;
        else interim += result[0].transcript;
      }
      setState((prev) => ({
        ...prev,
        transcript: prev.transcript + final,
        interimTranscript: interim,
      }));
      if (final && onResultCallback.current) onResultCallback.current(final);
    };

    recognition.onerror = (event: ISpeechRecognitionErrorEvent) => {
      if (!mounted.current) return;
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setState((prev) => ({ ...prev, error: event.error, isListening: false }));
        isListeningRef.current = false;
      }
    };

    recognition.onend = () => {
      if (!mounted.current) return;
      if (!isListeningRef.current) return;

      if (retryCount.current >= MAX_RETRIES) {
        setState((prev) => ({ ...prev, error: 'microphone_unavailable', isListening: false }));
        isListeningRef.current = false;
        return;
      }

      const delay = BACKOFF_DELAYS[retryCount.current] ?? 4000;
      retryCount.current += 1;
      retryTimer.current = setTimeout(() => {
        if (!mounted.current || !isListeningRef.current) return;
        try { recognition.start(); } catch { /* already running */ }
      }, delay);
    };

    recognitionRef.current = recognition;

    return () => {
      mounted.current = false;
      if (retryTimer.current) clearTimeout(retryTimer.current);
      recognition.stop();
    };
  }, []);

  const startListening = useCallback((onResult?: (transcript: string) => void) => {
    if (!recognitionRef.current) return;
    onResultCallback.current = onResult ?? null;
    isListeningRef.current = true;
    retryCount.current = 0;
    setState((prev) => ({
      ...prev,
      isListening: true,
      transcript: '',
      interimTranscript: '',
      error: null,
    }));
    try { recognitionRef.current.start(); } catch { /* already running */ }
  }, []);

  const stopListening = useCallback(() => {
    if (!recognitionRef.current) return;
    isListeningRef.current = false;
    if (retryTimer.current) clearTimeout(retryTimer.current);
    setState((prev) => ({ ...prev, isListening: false }));
    recognitionRef.current.stop();
    onResultCallback.current = null;
  }, []);

  const resetTranscript = useCallback(() => {
    setState((prev) => ({ ...prev, transcript: '', interimTranscript: '' }));
  }, []);

  return { ...state, startListening, stopListening, resetTranscript };
}
