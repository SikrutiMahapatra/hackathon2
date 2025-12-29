import React, { useState, useRef } from "react";
import {
  Mic,
  Home,
  Bell,
  Settings,
  User,
  Plus,
  Trash2,
  Play,
  Square,
  LogOut,
  ArrowRight,
} from "lucide-react";

const App = () => {
  /* ---------------- AUTH ---------------- */
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const [authData, setAuthData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [currentUser, setCurrentUser] = useState(null);

  /* ---------------- NAV ---------------- */
  const [currentScreen, setCurrentScreen] = useState("welcome");

  /* ---------------- VOICE ---------------- */
  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState(null);
  const audioRef = useRef(null);

  /* ---------------- REMINDERS ---------------- */
  const [reminders, setReminders] = useState([]);
  const [newReminder, setNewReminder] = useState({ text: "", time: "" });

  /* ---------------- AUTH HANDLERS ---------------- */
  const handleAuthSubmit = () => {
    if (!authData.name || !authData.password) return;

    setCurrentUser({ name: authData.name });
    setIsLoggedIn(true);
    setShowAuthModal(false);
    setCurrentScreen("home");
    setAuthData({ name: "", email: "", password: "" });
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    setCurrentScreen("welcome");
  };

  const protectedNav = (screen) => {
    if (!isLoggedIn) {
      setShowAuthModal(true);
      return;
    }
    setCurrentScreen(screen);
  };

  /* ---------------- VOICE RECORD ---------------- */
  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mediaRecorder = new MediaRecorder(stream);
    const chunks = [];

    mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
    mediaRecorder.onstop = () => {
      const blob = new Blob(chunks, { type: "audio/wav" });
      setAudioURL(URL.createObjectURL(blob));
    };

    mediaRecorder.start();
    setIsRecording(true);

    setTimeout(() => {
      mediaRecorder.stop();
      setIsRecording(false);
    }, 2500);
  };

  /* ---------------- REMINDERS ---------------- */
  const addReminder = () => {
    if (!newReminder.text || !newReminder.time) return;
    setReminders([...reminders, { ...newReminder, id: Date.now() }]);
    setNewReminder({ text: "", time: "" });
  };

  /* ---------------- UI HELPERS ---------------- */
  const Card = ({ children }) => (
    <div className="bg-white/70 rounded-3xl p-6 shadow-md border border-[#D8CFC4] mb-6">
      {children}
    </div>
  );

  /* ---------------- SCREENS ---------------- */

  const WelcomeScreen = () => (
    <div className="min-h-screen bg-[#F2ECE1] flex flex-col items-center justify-center p-8 text-center">
      <h1 className="text-6xl mb-4">🌼 Voice Companion</h1>
      <p className="text-2xl text-[#6B8E6E] mb-8">
        A gentle helper for daily comfort
      </p>

      <Card>
        <p className="text-xl mb-2">🎤 Talk naturally</p>
        <p className="text-xl mb-2">⏰ Gentle reminders</p>
        <p className="text-xl">🧓 Made for elders</p>
      </Card>

      <button
        onClick={() => setShowAuthModal(true)}
        className="bg-[#6B8E6E] text-white text-2xl px-10 py-5 rounded-full shadow-lg flex items-center"
      >
        Get Started <ArrowRight className="ml-3" />
      </button>
    </div>
  );

  const HomeScreen = () => (
    <div className="min-h-screen bg-[#F2ECE1] p-8 pb-28 text-center">
      <h2 className="text-4xl mb-6">
        Welcome, {currentUser?.name} 🌿
      </h2>

      <button
        onClick={() => protectedNav("talk")}
        className="bg-[#6B8E6E] p-16 rounded-full shadow-xl text-white mb-6"
      >
        <Mic size={80} />
      </button>

      <p className="text-2xl">Tap to speak</p>
    </div>
  );

  const TalkScreen = () => (
    <div className="min-h-screen bg-[#F2ECE1] flex flex-col items-center justify-center p-8 pb-28">
      <h2 className="text-4xl mb-8">🌱 Speak Gently</h2>

      <button
        onClick={startRecording}
        className={`p-16 rounded-full shadow-xl text-white ${
          isRecording ? "bg-[#C97A6D]" : "bg-[#6B8E6E]"
        }`}
      >
        {isRecording ? <Square size={80} /> : <Mic size={80} />}
      </button>

      {audioURL && (
        <button
          onClick={() => audioRef.current.play()}
          className="mt-8 bg-[#BFAE9F] px-8 py-4 rounded-xl text-2xl"
        >
          <Play className="inline mr-2" /> Play Recording
        </button>
      )}

      <audio ref={audioRef} src={audioURL} />
    </div>
  );

  const RemindersScreen = () => (
    <div className="min-h-screen bg-[#F2ECE1] p-8 pb-28">
      <h2 className="text-4xl mb-6">🌸 Reminders</h2>

      <Card>
        <input
          className="w-full p-4 text-2xl mb-4 rounded-xl border"
          placeholder="What should I remember?"
          value={newReminder.text}
          onChange={(e) =>
            setNewReminder({ ...newReminder, text: e.target.value })
          }
        />
        <input
          type="time"
          className="w-full p-4 text-2xl mb-4 rounded-xl border"
          value={newReminder.time}
          onChange={(e) =>
            setNewReminder({ ...newReminder, time: e.target.value })
          }
        />
        <button
          onClick={addReminder}
          className="bg-[#6B8E6E] text-white w-full py-4 rounded-xl text-2xl"
        >
          <Plus className="inline mr-2" /> Add Reminder
        </button>
      </Card>

      {reminders.map((r) => (
        <Card key={r.id}>
          <div className="flex justify-between items-center">
            <div>
              <p className="text-2xl">{r.text}</p>
              <p className="text-xl text-gray-600">{r.time}</p>
            </div>
            <Trash2
              size={32}
              className="text-[#C97A6D] cursor-pointer"
              onClick={() =>
                setReminders(reminders.filter((x) => x.id !== r.id))
              }
            />
          </div>
        </Card>
      ))}
    </div>
  );

  /* ---------------- AUTH MODAL ---------------- */
  const AuthModal = () => (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white p-8 rounded-3xl w-full max-w-md text-center">
        <h2 className="text-4xl mb-6">
          {isSignup ? "Create Account" : "Welcome Back"}
        </h2>

        <input
          className="w-full p-4 text-2xl mb-4 border rounded-xl"
          placeholder="Your Name"
          value={authData.name}
          onChange={(e) =>
            setAuthData({ ...authData, name: e.target.value })
          }
        />

        {isSignup && (
          <input
            className="w-full p-4 text-2xl mb-4 border rounded-xl"
            placeholder="Email (optional)"
            value={authData.email}
            onChange={(e) =>
              setAuthData({ ...authData, email: e.target.value })
            }
          />
        )}

        <input
          type="password"
          className="w-full p-4 text-2xl mb-6 border rounded-xl"
          placeholder="Password"
          value={authData.password}
          onChange={(e) =>
            setAuthData({ ...authData, password: e.target.value })
          }
        />

        <button
          onClick={handleAuthSubmit}
          className="bg-[#6B8E6E] text-white w-full py-4 rounded-xl text-2xl mb-4"
        >
          {isSignup ? "Sign Up" : "Login"}
        </button>

        <button
          onClick={() => setIsSignup(!isSignup)}
          className="text-xl text-[#6B8E6E]"
        >
          {isSignup
            ? "Already have an account? Login"
            : "New here? Create an account"}
        </button>
      </div>
    </div>
  );

  /* ---------------- NAVBAR ---------------- */
  const NavBar = () => (
    <div className="fixed bottom-0 w-full bg-[#6B8E6E] flex justify-around py-4 text-white rounded-t-3xl shadow-xl">
      <Home size={32} onClick={() => setCurrentScreen("welcome")} />
      <Mic size={32} onClick={() => protectedNav("talk")} />
      <Bell size={32} onClick={() => protectedNav("reminders")} />
      <Settings size={32} onClick={() => setCurrentScreen("home")} />
      <LogOut size={32} onClick={handleLogout} />
    </div>
  );

  return (
    <>
      {showAuthModal && <AuthModal />}

      {currentScreen === "welcome" && <WelcomeScreen />}
      {currentScreen === "home" && <HomeScreen />}
      {currentScreen === "talk" && <TalkScreen />}
      {currentScreen === "reminders" && <RemindersScreen />}

      <NavBar />
    </>
  );
};

export default App;
