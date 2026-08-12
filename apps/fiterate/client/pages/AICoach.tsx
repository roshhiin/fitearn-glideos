import React from "react";
import { Bot, MessageCircle } from "lucide-react";

export default function AICoach() {
  return (
    <div className="flex flex-col items-center justify-center gap-5 py-20">
      <div className="flex size-20 items-center justify-center rounded-full bg-accent">
        <Bot className="size-10 text-accent-fg" />
      </div>
      <div className="text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-primary">
          AI Nutrition Coach
        </h1>
        <p className="mt-2 max-w-sm text-sm text-secondary">
          Your personal nutrition assistant is ready. Tap the chat bubble in the
          corner to ask about meal plans, ingredients, macros, or any nutrition
          question.
        </p>
      </div>
      <div className="flex items-center gap-2 rounded-full bg-inset px-4 py-2 text-sm text-secondary">
        <MessageCircle className="size-4" />
        <span>Tap the bubble to start chatting</span>
      </div>
    </div>
  );
}
