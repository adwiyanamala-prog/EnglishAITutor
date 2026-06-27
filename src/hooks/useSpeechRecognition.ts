import { useCallback, useEffect, useRef, useState } from 'react';

// The Web Speech API isn't in the standard TS DOM lib in a portable way, so we
// describe just the slice we use.
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
}

function getRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  return (
    (window as any).SpeechRecognition ||
    (window as any).webkitSpeechRecognition ||
    null
  );
}

export interface UseSpeechRecognitionResult {
  /** Whether the browser supports the Web Speech API at all. */
  supported: boolean;
  /** Whether a recognition session is currently active. */
  listening: boolean;
  /** Live transcript (interim + final) for the current session. */
  transcript: string;
  /** Last error code, if any (e.g. "not-allowed", "no-speech"). */
  error: string | null;
  /** Begin listening. `lang` defaults to en-US. */
  start: (lang?: string) => void;
  /** Stop listening (keeps the transcript). */
  stop: () => void;
  /** Clear the current transcript and error. */
  reset: () => void;
}

/**
 * Thin wrapper around SpeechRecognition / webkitSpeechRecognition with feature
 * detection. When unsupported, `supported` is false and callers should fall
 * back to typed input.
 */
export function useSpeechRecognition(): UseSpeechRecognitionResult {
  const Ctor = getRecognitionCtor();
  const supported = Ctor !== null;

  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  const reset = useCallback(() => {
    setTranscript('');
    setError(null);
  }, []);

  const start = useCallback(
    (lang = 'en-US') => {
      if (!Ctor) {
        setError('not-supported');
        return;
      }
      // Tear down any prior session first.
      recognitionRef.current?.abort();

      const recognition = new Ctor();
      recognition.lang = lang;
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onresult = (event: any) => {
        let text = '';
        for (let i = 0; i < event.results.length; i++) {
          text += event.results[i][0].transcript;
        }
        setTranscript(text);
      };
      recognition.onerror = (event: any) => {
        setError(event?.error || 'unknown');
        setListening(false);
      };
      recognition.onend = () => {
        setListening(false);
      };

      recognitionRef.current = recognition;
      setTranscript('');
      setError(null);
      try {
        recognition.start();
        setListening(true);
      } catch (err) {
        // start() throws if called while already running.
        console.warn('SpeechRecognition.start failed', err);
        setError('start-failed');
        setListening(false);
      }
    },
    [Ctor],
  );

  // Clean up on unmount.
  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  return { supported, listening, transcript, error, start, stop, reset };
}

export default useSpeechRecognition;
