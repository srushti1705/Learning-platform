import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useVoiceAssistant } from "../hooks/useVoice";
import { useAuth } from "../context/AuthContext";
import BrandLogo from "../components/BrandLogo";


const STATE_IDLE = "IDLE";
const STATE_GREETING = "GREETING";
const STATE_LISTENING = "LISTENING";
const STATE_PROCESSING = "PROCESSING";
const STATE_SPEAKING = "SPEAKING";

const modes = [
  {
    key: "blind",
    title: "Blind / Low Vision",
    description: "Voice-first interface with high-contrast elements and full screen reader optimization.",
    icon: "visibility_off",
    accent: "primary",
    bgFixed: "bg-primary-fixed",
    textAccent: "text-primary",
    ringColor: "ring-primary/20",
    borderActive: "border-primary",
    groupHoverBg: "group-hover:bg-primary"
  },
  {
    key: "deaf",
    title: "Deaf / Hard of Hearing",
    description: "Visual-first interaction with real-time transcription and visual haptic feedback.",
    icon: "hearing_disabled",
    accent: "tertiary",
    bgFixed: "bg-tertiary-fixed",
    textAccent: "text-tertiary",
    ringColor: "ring-tertiary/20",
    borderActive: "border-tertiary",
    groupHoverBg: "group-hover:bg-tertiary"
  },
  {
    key: "motor",
    title: "Motor Impaired",
    description: "Adaptive inputs with oversized hit areas, eye-tracking support, and simplified gestures.",
    icon: "accessible",
    accent: "secondary",
    bgFixed: "bg-secondary-fixed",
    textAccent: "text-secondary",
    ringColor: "ring-secondary/20",
    borderActive: "border-secondary",
    groupHoverBg: "group-hover:bg-secondary"
  }
];

const demoAccounts = [
  {
    mode: "blind",
    title: "Blind / Low Vision",
    name: "Maya Lin",
    email: "maya.lin@luminalearn.demo",
    icon: "visibility_off",
    accent: "primary",
    badgeBg: "bg-primary-fixed text-primary",
    borderActive: "border-primary",
    description: "Voice-guided navigation and screen reader controls"
  },
  {
    mode: "deaf",
    title: "Deaf / Hard of Hearing",
    name: "Elena Rostova",
    email: "elena.rostova@luminalearn.demo",
    icon: "hearing_disabled",
    accent: "tertiary",
    badgeBg: "bg-tertiary-fixed text-tertiary",
    borderActive: "border-tertiary",
    description: "Real-time captions, haptic cues & visual sign support"
  },
  {
    mode: "motor",
    title: "Motor Impaired",
    name: "Marcus Reid",
    email: "marcus.reid@luminalearn.demo",
    icon: "accessible",
    accent: "secondary",
    badgeBg: "bg-secondary-fixed text-secondary",
    borderActive: "border-secondary",
    description: "Head/eye tracking, large hit targets & voice dwell"
  }
];

export default function Landing() {
  const [selected, setSelected] = useState(null);
  const [showDemoModal, setShowDemoModal] = useState(false);
  const navigate = useNavigate();
  const { loginDemoUser, DEMO_MODE, user, disabilityType, logout } = useAuth();

  const {
    registerContext,
    speak,
    stop,
    resumeListening: globalResumeListening,
    speechBubble,
    setSpeechBubble,
    transcript,
    setTranscript,
    agentState,
    setAgentState
  } = useVoiceAssistant();

  const [showSpeechBubble, setShowSpeechBubble] = useState(true);
  const [showDebugPanel, setShowDebugPanel] = useState(false);

  // Debug Panel States
  const [debugStatus, setDebugStatus] = useState("Idle");
  const [debugTranscript, setDebugTranscript] = useState("");
  const [debugNormalized, setDebugNormalized] = useState("");
  const [debugIntent, setDebugIntent] = useState("None");
  const [debugFunction, setDebugFunction] = useState("None");
  const [debugResult, setDebugResult] = useState("None");

  const selectedRef = useRef(null);
  const hasSpokenRef = useRef(false);

  const textToSpeak = "Hello! I am LuminaLearn. Please say Blind Mode, Deaf Mode, or Motor Mode, or choose an option to begin.";

  const setSelectedWithRef = useCallback((val) => {
    selectedRef.current = val;
    setSelected(val);
  }, []);

  const speakText = useCallback((text, onEndCallback) => {
    setSpeechBubble(text);
    speak(text, onEndCallback);
  }, [speak, setSpeechBubble]);

  const resumeListening = useCallback(() => {
    setAgentState(STATE_LISTENING);
    setDebugStatus("Listening...");
    globalResumeListening();
  }, [globalResumeListening, setAgentState]);

  const playGreeting = useCallback((force = false) => {
    if (hasSpokenRef.current && !force) return;
    hasSpokenRef.current = true;

    setAgentState(STATE_SPEAKING);
    setDebugStatus("Speaking...");
    stop();
    setShowSpeechBubble(true);

    speakText(textToSpeak, () => {
      setTimeout(() => {
        resumeListening();
      }, 100);
    });
  }, [speakText, resumeListening, stop, setAgentState, textToSpeak]);

  const handleOrbClick = useCallback(() => {
    playGreeting(true);
  }, [playGreeting]);

  // Trigger greeting automatically on page load + first user gesture fallback (bypasses browser autoplay policy)
  useEffect(() => {
    // Attempt immediate speech on load
    const loadTimer = setTimeout(() => {
      playGreeting(false);
    }, 200);

    // If browser autoplay policies block background speech synthesis until user interacts,
    // ensure the very first interaction triggers speech immediately
    const handleFirstGesture = () => {
      if (window.speechSynthesis && window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      playGreeting(false);
      removeGestureListeners();
    };

    const removeGestureListeners = () => {
      window.removeEventListener("click", handleFirstGesture);
      window.removeEventListener("keydown", handleFirstGesture);
      window.removeEventListener("touchstart", handleFirstGesture);
      window.removeEventListener("pointerdown", handleFirstGesture);
    };

    window.addEventListener("click", handleFirstGesture, { once: true });
    window.addEventListener("keydown", handleFirstGesture, { once: true });
    window.addEventListener("touchstart", handleFirstGesture, { once: true });
    window.addEventListener("pointerdown", handleFirstGesture, { once: true });

    return () => {
      clearTimeout(loadTimer);
      removeGestureListeners();
    };
  }, [playGreeting]);

  const selectMode = useCallback((modeKey, playTTS = true) => {
    setSelectedWithRef(modeKey);

    if (playTTS) {
      const modeName = modes.find(m => m.key === modeKey)?.title;
      const replyText = `${modeName} selected. Would you like to Login or Sign Up?`;

      setAgentState(STATE_SPEAKING);
      setDebugStatus("Speaking...");
      stop();

      console.log(`Assistant Speaking:\n"${replyText}"`);

      speakText(replyText, () => {
        setTimeout(() => {
          resumeListening();
        }, 100);
      });
    }
  }, [speakText, resumeListening, setSelectedWithRef, stop, setAgentState]);

  const selectBlindMode = useCallback(() => {
    selectMode("blind", true);
  }, [selectMode]);

  const selectMotorMode = useCallback(() => {
    selectMode("motor", true);
  }, [selectMode]);

  const handleLoginRedirect = useCallback(() => {
    if (!selected) return;
    navigate(`/${selected}/login`);
  }, [selected, navigate]);

  const handleSignupRedirect = useCallback(() => {
    if (!selected) return;
    navigate(`/${selected}/signup`);
  }, [selected, navigate]);

  const handleDemoLogin = useCallback((modeKey) => {
    const targetMode = modeKey || selectedRef.current || selected;
    if (!targetMode) {
      setShowDemoModal(true);
      return;
    }

    const demoAcc = demoAccounts.find((acc) => acc.mode === targetMode);
    const replyText = `Logging into demo account for ${demoAcc?.title || targetMode}.`;

    setAgentState(STATE_SPEAKING);
    setDebugStatus("Speaking...");
    stop();
    speakText(replyText, () => {
      loginDemoUser(targetMode);
      navigate(`/${targetMode}`);
    });
  }, [selected, speakText, loginDemoUser, navigate, stop, setAgentState]);

  const openLogin = useCallback(() => {
    if (!selectedRef.current) {
      const replyText = "Please select Blind Mode or Motor Mode first before logging in.";
      setAgentState(STATE_SPEAKING);
      setDebugStatus("Speaking...");
      stop();
      console.log(`Assistant Speaking:\n"${replyText}"`);
      speakText(replyText, () => {
        setTimeout(() => {
          resumeListening();
        }, 100);
      });
      return;
    }
    const replyText = "Opening adaptive login.";
    setAgentState(STATE_SPEAKING);
    setDebugStatus("Speaking...");
    stop();
    console.log(`Assistant Speaking:\n"${replyText}"`);
    speakText(replyText, () => {
      navigate(`/${selectedRef.current}/login`);
    });
  }, [speakText, resumeListening, stop, navigate, setAgentState]);

  const openSignup = useCallback(() => {
    if (!selectedRef.current) {
      const replyText = "Please select Blind Mode or Motor Mode first before signing up.";
      setAgentState(STATE_SPEAKING);
      setDebugStatus("Speaking...");
      stop();
      console.log(`Assistant Speaking:\n"${replyText}"`);
      speakText(replyText, () => {
        setTimeout(() => {
          resumeListening();
        }, 100);
      });
      return;
    }
    const replyText = "Opening adaptive registration.";
    setAgentState(STATE_SPEAKING);
    setDebugStatus("Speaking...");
    stop();
    console.log(`Assistant Speaking:\n"${replyText}"`);
    speakText(replyText, () => {
      navigate(`/${selectedRef.current}/signup`);
    });
  }, [speakText, resumeListening, stop, navigate, setAgentState]);

  // Normalize transcript text
  const normalizeTranscript = useCallback((text) => {
    let normalized = text.toLowerCase().trim();

    // Exact mapping matches
    if (normalized === "log in" || normalized === "login" || normalized.includes("log in") || normalized.includes("login")) {
      return "login";
    }
    if (normalized === "sign up" || normalized === "signup" || normalized.includes("sign up") || normalized.includes("signup")) {
      return "signup";
    }
    if (normalized === "register" || normalized.includes("register")) {
      return "signup";
    }
    if (normalized === "blind" || normalized === "blind mode" || normalized.includes("blind")) {
      return "blind mode";
    }
    if (normalized === "motor" || normalized === "motor mode" || normalized.includes("motor")) {
      return "motor mode";
    }
    if (normalized === "demo" || normalized === "demo mode" || normalized.includes("demo account") || normalized.includes("demo")) {
      return "demo mode";
    }

    return normalized;
  }, []);

  // Intent detection and callback mapper
  const detectIntent = useCallback((normalizedText) => {
    if (normalizedText === "blind mode") {
      return { intent: "SELECT_MODE", entity: "blind", action: selectBlindMode, funcName: "selectBlindMode()" };
    }
    if (normalizedText === "motor mode") {
      return { intent: "SELECT_MODE", entity: "motor", action: selectMotorMode, funcName: "selectMotorMode()" };
    }
    if (normalizedText === "login") {
      return { intent: "OPEN_LOGIN", entity: null, action: openLogin, funcName: "openLogin()" };
    }
    if (normalizedText === "signup") {
      return { intent: "OPEN_SIGNUP", entity: null, action: openSignup, funcName: "openSignup()" };
    }
    if (normalizedText === "demo mode") {
      return {
        intent: "DEMO_LOGIN",
        entity: selectedRef.current || null,
        action: () => {
          if (selectedRef.current) {
            handleDemoLogin(selectedRef.current);
          } else {
            setShowDemoModal(true);
            const replyText = "Please select a demo account for Blind, Deaf, or Motor mode.";
            setAgentState(STATE_SPEAKING);
            setDebugStatus("Speaking...");
            speakText(replyText, () => {
              setTimeout(() => { resumeListening(); }, 100);
            });
          }
        },
        funcName: "handleDemoLogin()"
      };
    }
    if (normalizedText.includes("home")) {
      return {
        intent: "NAVIGATE_HOME", entity: null, action: () => {
          const replyText = "You are on the homepage.";
          setAgentState(STATE_SPEAKING);
          setDebugStatus("Speaking...");
          console.log(`Assistant Speaking:\n"${replyText}"`);
          speakText(replyText, () => {
            setTimeout(() => { resumeListening(); }, 100);
          });
        }, funcName: "navigateHome()"
      };
    }
    if (normalizedText.includes("dashboard") || normalizedText.includes("continue learning")) {
      return {
        intent: "NAVIGATE_DASHBOARD", entity: null, action: () => {
          if (selectedRef.current) {
            const replyText = "Opening dashboard...";
            setAgentState(STATE_SPEAKING);
            setDebugStatus("Speaking...");
              console.log(`Assistant Speaking:\n"${replyText}"`);
            speakText(replyText, () => { navigate(`/${selectedRef.current}`); });
          } else {
            const replyText = "Please select Blind Mode or Motor Mode first.";
            setAgentState(STATE_SPEAKING);
            setDebugStatus("Speaking...");
              console.log(`Assistant Speaking:\n"${replyText}"`);
            speakText(replyText, () => {
              setTimeout(() => { resumeListening(); }, 100);
            });
          }
        }, funcName: "navigateDashboard()"
      };
    }
    if (normalizedText.includes("courses")) {
      return {
        intent: "VIEW_COURSES", entity: null, action: () => {
          const replyText = "Please sign in first to view your courses.";
          setAgentState(STATE_SPEAKING);
          setDebugStatus("Speaking...");
          console.log(`Assistant Speaking:\n"${replyText}"`);
          speakText(replyText, () => {
            setTimeout(() => { resumeListening(); }, 100);
          });
        }, funcName: "viewCourses()"
      };
    }
    if (normalizedText.includes("profile")) {
      return {
        intent: "VIEW_PROFILE", entity: null, action: () => {
          const replyText = "Please sign in first to view your profile.";
          setAgentState(STATE_SPEAKING);
          setDebugStatus("Speaking...");
          console.log(`Assistant Speaking:\n"${replyText}"`);
          speakText(replyText, () => {
            setTimeout(() => { resumeListening(); }, 100);
          });
        }, funcName: "viewProfile()"
      };
    }
    if (normalizedText.includes("settings")) {
      return {
        intent: "VIEW_SETTINGS", entity: null, action: () => {
          const replyText = "Please sign in first to view settings.";
          setAgentState(STATE_SPEAKING);
          setDebugStatus("Speaking...");
          console.log(`Assistant Speaking:\n"${replyText}"`);
          speakText(replyText, () => {
            setTimeout(() => { resumeListening(); }, 100);
          });
        }, funcName: "viewSettings()"
      };
    }
    if (normalizedText.includes("next")) {
      return {
        intent: "NEXT", entity: null, action: () => {
          if (selectedRef.current) {
            openLogin();
          } else {
            const replyText = "Please select an accessibility mode first.";
            setAgentState(STATE_SPEAKING);
            setDebugStatus("Speaking...");
              console.log(`Assistant Speaking:\n"${replyText}"`);
            speakText(replyText, () => {
              setTimeout(() => { resumeListening(); }, 100);
            });
          }
        }, funcName: "goNext()"
      };
    }
    if (normalizedText.includes("back")) {
      return {
        intent: "BACK", entity: null, action: () => {
          setSelectedWithRef(null);
          const replyText = "Selection cleared.";
          setAgentState(STATE_SPEAKING);
          setDebugStatus("Speaking...");
          console.log(`Assistant Speaking:\n"${replyText}"`);
          speakText(replyText, () => {
            setTimeout(() => { resumeListening(); }, 100);
          });
        }, funcName: "goBack()"
      };
    }
    if (normalizedText.includes("repeat")) {
      return {
        intent: "REPEAT", entity: null, action: () => {
          handleOrbClick();
        }, funcName: "repeatInstructions()"
      };
    }
    if (normalizedText.includes("help")) {
      return {
        intent: "HELP", entity: null, action: () => {
          const replyText = "Supported commands are: Blind Mode, Motor Mode, Login, Sign Up, Home, Dashboard, Courses, Back, Repeat, and Help.";
          setAgentState(STATE_SPEAKING);
          setDebugStatus("Speaking...");
          console.log(`Assistant Speaking:\n"${replyText}"`);
          speakText(replyText, () => {
            setTimeout(() => { resumeListening(); }, 100);
          });
        }, funcName: "showHelp()"
      };
    }

    return null;
  }, [selectBlindMode, selectMotorMode, openLogin, openSignup, speakText, resumeListening, setSelectedWithRef, setAgentState, handleOrbClick, navigate]);


  // Speech Recognition Context Registration
  useEffect(() => {
    const unregister = registerContext("LANDING", (spokenText, confidence) => {
      setTranscript(spokenText);
      setDebugTranscript(spokenText);

      const normalized = normalizeTranscript(spokenText);
      setDebugNormalized(normalized);

      const intentObj = detectIntent(normalized);
      if (intentObj) {
        setDebugIntent(intentObj.intent);
        setDebugFunction(intentObj.funcName);
        setDebugResult("SUCCESS");
        intentObj.action();
      } else {
        const replyText = "I didn't understand that command. Please try again.";
        setDebugIntent("UNKNOWN");
        setDebugFunction("None");
        setDebugResult("ERROR");

        setAgentState(STATE_SPEAKING);
        setDebugStatus("Speaking...");
        speakText(replyText, () => {
          setTimeout(() => {
            resumeListening();
          }, 100);
        });
      }
    }, true);
    return unregister;
  }, [registerContext, normalizeTranscript, detectIntent, speakText, resumeListening, setAgentState, setTranscript]);





  const getStatusText = () => {
    switch (agentState) {
      case STATE_GREETING:
        return "LuminaLearn is greeting you...";
      case STATE_LISTENING:
        return "Listening (say 'blind mode' or 'motor mode')...";
      case STATE_PROCESSING:
        return "Processing command...";
      case STATE_SPEAKING:
        return "LuminaLearn is speaking...";
      default:
        return "Voice agent ready";
    }
  };

  const selectedMode = modes.find((m) => m.key === selected);
  const isListening = agentState === STATE_LISTENING;

  return (
    <div className="min-h-screen bg-background text-on-surface font-sans selection:bg-primary selection:text-white studio-grid-bg">
      {/* ── Header ── */}
      <header className="fixed top-0 w-full z-50 flex justify-between items-center px-margin-mobile md:px-margin-desktop h-16 bg-surface/85 backdrop-blur-xl border-b border-outline-variant/60 shadow-sm">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/")}>
          <BrandLogo size="md" showTagline />
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-primary-fixed text-primary border border-primary/20 hidden sm:inline-block ml-2">
            3 Adaptive Modes
          </span>
        </div>
        <div className="flex items-center gap-3">
          {user && disabilityType ? (
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-on-surface-variant hidden md:inline">
                {user.displayName || user.email}
              </span>
              <button
                onClick={() => navigate(`/${disabilityType}`)}
                className="px-3 py-1.5 rounded-xl bg-primary text-white text-xs font-bold hover:brightness-110 active:scale-95 transition-all shadow-sm"
              >
                Dashboard
              </button>
              <button
                onClick={logout}
                className="px-3 py-1.5 rounded-xl border border-outline-variant/40 text-on-surface-variant hover:bg-surface-container-high text-xs font-semibold active:scale-95 transition-all"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                const el = document.getElementById("modes-grid");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              className="px-4 py-1.5 rounded-xl bg-primary text-white text-xs font-bold hover:brightness-110 active:scale-95 transition-all shadow-sm"
            >
              Select Mode
            </button>
          )}
          <button className="p-2 rounded-full hover:bg-surface-container-high transition-colors active:scale-90 duration-200" aria-label="Accessibility Settings">
            <span className="material-symbols-outlined text-on-surface-variant">settings_accessibility</span>
          </button>
        </div>
      </header>

      {/* ── Main Split-Studio Hero ── */}
      <main className="pt-24 pb-28 px-margin-mobile md:px-margin-desktop">
        <section className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start pt-4">
          {/* Left Column: Editorial Intro + Instant Demo Dock */}
          <div className="lg:col-span-5 flex flex-col gap-6 lg:sticky lg:top-24">
            <div className="inline-flex self-start items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-white/10 shadow-sm text-xs font-semibold text-primary">
              <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
              <span>LuminaLearn Studio · Multi-Modal EdTech</span>
            </div>

            <div>
              <h1 className="text-4xl md:text-5xl xl:text-6xl font-extrabold mb-4 text-on-surface font-headline leading-[1.08] tracking-tight">
                Welcome to <span className="bg-gradient-to-r from-primary via-emerald-300 to-secondary bg-clip-text text-transparent">LuminaLearn</span>
              </h1>
              <p className="text-base md:text-lg text-on-surface-variant leading-relaxed">
                An adaptive learning workspace engineered around your senses — switch seamlessly between voice-first, visual-first, and hands-free navigation.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 rounded-lg bg-primary-fixed text-primary text-xs font-semibold border border-primary/20">Voice-First</span>
              <span className="px-3 py-1 rounded-lg bg-tertiary-fixed text-tertiary text-xs font-semibold border border-tertiary/20">Visual &amp; ASL</span>
              <span className="px-3 py-1 rounded-lg bg-secondary-fixed text-secondary text-xs font-semibold border border-secondary/20">Head-Track &amp; Dwell</span>
            </div>

            {/* Active Session Status Notice */}
            {user && disabilityType && (
              <div className="w-full p-4 rounded-2xl bg-primary-fixed border border-primary/35 flex flex-wrap items-center justify-between gap-4 shadow-sm animate-fadeIn">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                    verified_user
                  </span>
                  <div>
                    <p className="text-sm font-bold text-on-surface">
                      Signed in as {user.displayName || user.email}
                    </p>
                    <p className="text-xs text-on-surface-variant">
                      Current Mode: <strong className="text-primary font-bold">{modes.find((m) => m.key === disabilityType)?.title || disabilityType}</strong>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/${disabilityType}`)}
                    className="px-4 py-2 rounded-xl bg-primary text-slate-950 text-xs font-bold shadow-sm hover:brightness-110 active:scale-95 transition-all cursor-pointer"
                  >
                    Continue
                  </button>
                  <button
                    type="button"
                    onClick={logout}
                    className="px-3 py-2 rounded-xl border border-white/15 text-on-surface-variant hover:bg-white/5 text-xs font-semibold active:scale-95 transition-all cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            )}

            {/* Instant Demo Dock */}
            <div className="rounded-2xl bg-surface/90 border border-white/10 p-5 flex flex-col gap-3 shadow-studio">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary !text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>bolt</span>
                  <span className="text-xs font-bold uppercase tracking-wider text-on-surface">Instant Demo Launch</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDemoModal(true)}
                  className="text-xs text-secondary hover:underline font-semibold cursor-pointer"
                >
                  View all 3
                </button>
              </div>
              <button
                type="button"
                onClick={() => handleDemoLogin(selected)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all border border-dashed border-primary/50 bg-primary-fixed hover:bg-primary/25 hover:border-primary active:scale-[0.99] group cursor-pointer"
                aria-label={
                  selected
                    ? `Explore with demo account for ${selectedMode?.title}`
                    : "Try LuminaLearn Demo Account"
                }
              >
                <div className="text-left">
                  <div className="font-bold text-primary leading-snug">
                    {selected ? `Launch ${selectedMode?.title} Demo` : "Explore with Demo Account"}
                  </div>
                  <div className="text-xs text-on-surface-variant font-normal">
                    {selected ? (
                      <span>
                        As <strong className="text-on-surface font-medium">{demoAccounts.find(d => d.mode === selected)?.name}</strong> ({demoAccounts.find(d => d.mode === selected)?.email})
                      </span>
                    ) : (
                      <span>1-click access as Maya Lin, Elena Rostova, or Marcus Reid</span>
                    )}
                  </div>
                </div>
                <span className="material-symbols-outlined text-primary group-hover:translate-x-1 transition-transform">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>

          {/* Right Column: Interactive Mode Stack + Auth Bar */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            <div id="modes-grid" className="flex flex-col gap-4 w-full">
              {modes.map((mode, idx) => {
                const isSelected = selected === mode.key;
                const isCurrentActive = disabilityType === mode.key;
                return (
                  <button
                    key={mode.key}
                    onClick={() => selectMode(mode.key, true)}
                    className={`glass-card p-6 rounded-2xl text-left flex items-center gap-5 group focus-visible w-full cursor-pointer relative ${
                      isSelected
                        ? `-translate-y-0.5 border-2 ${mode.borderActive} ring-4 ${mode.ringColor} shadow-lg`
                        : "border border-white/10 hover:-translate-y-0.5 shadow-sm"
                    }`}
                    aria-pressed={isSelected}
                    aria-label={`Select ${mode.title}`}
                  >
                    <div className={`w-14 h-14 shrink-0 rounded-2xl ${mode.bgFixed} flex items-center justify-center ${mode.textAccent} ${mode.groupHoverBg} group-hover:text-slate-950 transition-all`}>
                      <span className="material-symbols-outlined !text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                        {mode.icon}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[11px] font-mono text-on-surface-variant/70">0{idx + 1}</span>
                        <h3 className="text-lg md:text-xl font-bold text-on-surface font-headline">{mode.title}</h3>
                        {isCurrentActive && (
                          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-on-surface-variant text-sm leading-relaxed">{mode.description}</p>
                    </div>

                    <div className={`shrink-0 flex items-center ${mode.textAccent} font-bold text-xs md:text-sm`}>
                      <span className="hidden sm:inline">{isSelected ? "Selected" : isCurrentActive ? "Switch" : "Select"}</span>
                      <span className="material-symbols-outlined ml-1 text-base">arrow_forward</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Auth Actions */}
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                onClick={handleLoginRedirect}
                disabled={!selected}
                className={`w-full flex items-center justify-center gap-2 px-6 py-4 rounded-2xl text-base font-bold transition-all shadow-md ${
                  selected
                    ? "bg-primary text-slate-950 hover:brightness-110 active:scale-[0.98] cursor-pointer shadow-primary/20"
                    : "bg-surface-container-high text-on-surface-variant/40 cursor-not-allowed border border-white/5"
                }`}
                aria-label={selected ? `Sign in to ${selectedMode?.title}` : "Select an accessibility profile above to sign in"}
              >
                <span className="material-symbols-outlined text-lg">login</span>
                <span>Sign In</span>
              </button>

              <button
                onClick={handleSignupRedirect}
                disabled={!selected}
                className={`w-full flex items-center justify-center gap-2 px-6 py-4 rounded-2xl text-base font-semibold transition-all shadow-md ${
                  selected
                    ? "bg-surface text-on-surface hover:bg-surface-container-high active:scale-[0.98] cursor-pointer border border-white/15"
                    : "bg-surface-container-high text-on-surface-variant/40 cursor-not-allowed border border-white/5"
                }`}
                aria-label={selected ? `Create account for ${selectedMode?.title}` : "Select an accessibility profile above to sign up"}
              >
                <span className="material-symbols-outlined text-lg">person_add</span>
                <span>{selected ? "Create Account" : "Sign Up"}</span>
              </button>
            </div>

            <p className="text-center text-xs text-on-surface-variant/70 leading-relaxed">
              {selected
                ? `Ready for ${selectedMode?.title}. Sign in, create an account, or launch the instant demo.`
                : "Select an accessibility profile above to Sign In, Create Account, or launch a Demo."}
            </p>
          </div>
        </section>
      </main>

      {/* ── Demo Accounts Selection Modal ── */}
      {showDemoModal && (
        <div 
          className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn"
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-modal-title"
          onClick={() => setShowDemoModal(false)}
        >
          <div 
            className="bg-surface rounded-3xl p-6 md:p-8 max-w-lg w-full border border-outline-variant/30 shadow-2xl flex flex-col gap-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-outline-variant/20 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-primary-fixed flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined !text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                    bolt
                  </span>
                </div>
                <div>
                  <h2 id="demo-modal-title" className="text-xl font-bold text-on-surface font-headline">
                    Instant Demo Accounts
                  </h2>
                  <p className="text-xs text-on-surface-variant">
                    Select any profile below to immediately launch its adaptive dashboard.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowDemoModal(false)}
                className="p-2 rounded-full hover:bg-surface-container-high text-on-surface-variant transition-colors"
                aria-label="Close demo modal"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {demoAccounts.map((account) => (
                <button
                  key={account.mode}
                  type="button"
                  onClick={() => {
                    setShowDemoModal(false);
                    selectMode(account.mode, false);
                    handleDemoLogin(account.mode);
                  }}
                  className="w-full text-left p-4 rounded-2xl border border-white/10 hover:border-primary bg-surface-container-low/80 hover:bg-surface-container-high transition-all shadow-sm flex items-center justify-between group cursor-pointer active:scale-[0.99]"
                >
                  <div className="flex items-center gap-3.5">
                    <div className={`w-12 h-12 rounded-xl ${account.badgeBg} flex items-center justify-center text-current`}>
                      <span className="material-symbols-outlined !text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                        {account.icon}
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-on-surface">{account.title}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded-md font-semibold bg-surface-container-high text-on-surface-variant">
                          {account.name}
                        </span>
                      </div>
                      <p className="text-xs text-on-surface-variant mt-0.5">{account.description}</p>
                      <p className="text-[11px] text-primary/80 font-mono mt-0.5">{account.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center text-primary font-bold text-xs pl-2 group-hover:translate-x-1 transition-transform">
                    <span>Enter</span>
                    <span className="material-symbols-outlined ml-1 text-sm">arrow_forward</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="border-t border-outline-variant/20 pt-3 flex justify-between items-center text-xs text-on-surface-variant/70">
              <span>All demo data is isolated to your local session</span>
              <button
                type="button"
                onClick={() => setShowDemoModal(false)}
                className="text-primary font-semibold hover:underline"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Tiny LuminaLearn Voice Agent ── */}
      <div className="fixed bottom-6 left-6 z-[100] flex items-end gap-4 pointer-events-none">
        {/* Pulsing Orb */}
        <button
          onClick={handleOrbClick}
          className="pointer-events-auto relative w-14 h-14 rounded-full bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white shadow-xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all outline-none focus-visible ring-4 ring-primary/20"
          aria-label="Click to repeat voice instructions"
          title="Click to repeat instructions"
        >
          {/* Pulsing ring animations */}
          <span className="absolute -inset-1 rounded-full border border-primary/40 animate-ping opacity-75"></span>
          <span className="absolute -inset-2 rounded-full border border-secondary/20 animate-pulse opacity-50"></span>

          {/* Waveform/Mic Icon */}
          <span className="material-symbols-outlined !text-2xl animate-pulse" style={{ fontVariationSettings: "'FILL' 1" }}>
            settings_voice
          </span>
        </button>

        {/* Speech Bubble */}
        {showSpeechBubble && (
          <div className="pointer-events-auto relative bg-surface/95 backdrop-blur-md border border-white/15 rounded-2xl p-4 shadow-2xl max-w-xs md:max-w-sm flex flex-col gap-2 transition-all duration-300">
            <div className="flex items-start gap-3">
              {/* Play/Repeat Indicator */}
              <button
                onClick={handleOrbClick}
                className="flex-1 text-left select-none text-xs text-on-surface-variant font-medium leading-relaxed hover:text-primary transition-colors cursor-pointer"
                title="Click to repeat instructions"
              >
                "{textToSpeak}"
              </button>

              {/* Close Button */}
              <button
                onClick={() => setShowSpeechBubble(false)}
                className="p-1 rounded-md text-on-surface-variant/50 hover:text-on-surface hover:bg-white/10 transition-colors text-xs font-semibold"
                aria-label="Dismiss speech bubble"
              >
                <span className="material-symbols-outlined !text-sm">close</span>
              </button>
            </div>

            {/* Listening / Live Transcript status */}
            <div className="border-t border-white/10 pt-2 flex flex-col gap-1 text-[11px]">
              <div className="flex items-center gap-1.5 text-on-surface-variant/70">
                <span className={`w-1.5 h-1.5 rounded-full ${isListening ? "bg-emerald-400 animate-pulse" : "bg-zinc-500"}`} />
                <span>{getStatusText()}</span>
              </div>
              {transcript && (
                <div className="text-primary font-medium italic">
                  You said: "{transcript}"
                </div>
              )}
            </div>

            {/* Little bubble arrow */}
            <div className="absolute left-[-6px] bottom-5 w-3 h-3 bg-surface border-l border-b border-white/15 rotate-45"></div>
          </div>
        )}
      </div>

      {/* ── Debug Panel (Collapsible) ── */}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end gap-2">
        {showDebugPanel && (
          <div className="bg-zinc-900/95 backdrop-blur-md border border-zinc-700/70 rounded-2xl p-5 shadow-2xl text-white font-mono text-[11px] w-72 flex flex-col gap-3 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-zinc-700/60 pb-2">
              <span className="font-bold text-zinc-200 text-xs">LuminaLearn Voice Debug</span>
              <button
                type="button"
                onClick={() => setShowDebugPanel(false)}
                className="text-zinc-400 hover:text-white transition-colors"
                aria-label="Close debug panel"
              >
                <span className="material-symbols-outlined !text-sm">close</span>
              </button>
            </div>
            <div className="flex flex-col gap-2">
              <div>
                <span className="text-zinc-400 font-semibold font-sans">Status: </span>
                <span className="text-emerald-400 font-bold">{debugStatus}</span>
              </div>
              <div>
                <span className="text-zinc-400 font-semibold font-sans">Transcript: </span>
                <span className="text-white">"{debugTranscript || "none"}"</span>
              </div>
              <div>
                <span className="text-zinc-400 font-semibold font-sans">Normalized: </span>
                <span className="text-sky-300">"{debugNormalized || "none"}"</span>
              </div>
              <div>
                <span className="text-zinc-400 font-semibold font-sans">Intent: </span>
                <span className="text-amber-400 font-bold">{debugIntent}</span>
              </div>
              <div>
                <span className="text-zinc-400 font-semibold font-sans">Function: </span>
                <span className="text-teal-300">{debugFunction}</span>
              </div>
              <div>
                <span className="text-zinc-400 font-semibold font-sans">Result: </span>
                <span className={`font-bold ${debugResult === "SUCCESS" ? "text-emerald-400" : debugResult === "ERROR" ? "text-red-400" : "text-zinc-300"}`}>
                  {debugResult}
                </span>
              </div>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => setShowDebugPanel((v) => !v)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-zinc-900/90 hover:bg-zinc-900 text-zinc-200 border border-zinc-700/60 shadow-lg text-xs font-semibold backdrop-blur-md transition-all cursor-pointer"
          aria-expanded={showDebugPanel}
          aria-label="Toggle voice debug panel"
        >
          <span className={`w-2 h-2 rounded-full ${isListening ? "bg-emerald-400 animate-pulse" : "bg-amber-400"}`} />
          <span>Voice Inspector</span>
        </button>
      </div>
    </div>
  );
}