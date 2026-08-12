import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Nav } from "./components/Nav";
import { Toaster } from "./components/Toast";
import { Home, Bot, PlusCircle, User } from "lucide-react";
import Feed from "./pages/Feed";
import AICoach from "./pages/AICoach";
import Create from "./pages/Create";
import Profile from "./pages/Profile";

function useBotpressChat() {
  useEffect(() => {
    const injectScript = document.createElement("script");
    injectScript.src = "https://cdn.botpress.cloud/webchat/v5.0/inject.js";
    injectScript.async = true;
    document.head.appendChild(injectScript);

    const configScript = document.createElement("script");
    configScript.src =
      "https://files.bpcontent.cloud/2026/08/05/17/20260805170526-MLKC7BT7.js";
    configScript.defer = true;
    document.head.appendChild(configScript);

    return () => {
      document.head.removeChild(injectScript);
      document.head.removeChild(configScript);
    };
  }, []);
}

export default function App() {
  useBotpressChat();
  return (
    <BrowserRouter>
      <div className="min-h-dvh bg-background">
        <Nav
          items={[
            { href: "/", label: "Feed", icon: <Home /> },
            { href: "/coach", label: "AI Coach", icon: <Bot /> },
            { href: "/create", label: "Create", icon: <PlusCircle /> },
            { href: "/profile", label: "Profile", icon: <User /> },
          ]}
        />
        <main className="mx-auto max-w-[1200px] px-4 pb-24">
          <Routes>
            <Route path="/" element={<Feed />} />
            <Route path="/coach" element={<AICoach />} />
            <Route path="/create" element={<Create />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </main>
        <Toaster />
      </div>
    </BrowserRouter>
  );
}
