
"use client";

import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";

import {
  ArrowUp,
  Bot,
  Leaf,
  Sparkles,
  User,
} from "lucide-react";

import { Product } from "@/lib/products";
import { ProductCard } from "./product-card";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  products?: Product[];
  timestamp: Date;
  suggestions?: string[];
}

interface AIAssistantProps {
  prefillMessage?: string;
}

export function AIAssistant({
  prefillMessage,
}: AIAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content:
        "Hello! I'm your EcoSage assistant. I can help you discover thoughtful, sustainable alternatives for everyday living. What are you looking for today?",
      timestamp: new Date(),
    },
  ]);

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const uniqueId = useCallback(
    () => Math.random().toString(36).substring(2, 11),
    []
  );

  // Populate the input when a sample prompt is selected.
  useEffect(() => {
    if (prefillMessage?.trim()) {
      setInput(prefillMessage);
      inputRef.current?.focus();
    }
  }, [prefillMessage]);

  // Keep the latest message visible.
  useEffect(() => {
    const container = containerRef.current;

    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, isLoading]);

  const handleSendMessageWithText = useCallback(
    async (text: string) => {
      const trimmedText = text.trim();

      if (!trimmedText || isLoading) return;

      const userMessage: Message = {
        id: uniqueId(),
        role: "user",
        content: trimmedText,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setInput("");
      setIsLoading(true);

      try {
        const res = await fetch("/api/ai-assistant", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: trimmedText,
          }),
        });

        if (!res.ok) {
          throw new Error("Unable to get an AI response.");
        }

        const data = await res.json();

        const assistantMessage: Message = {
          id: uniqueId(),
          role: "assistant",
          content:
            data.content || "Sorry, I couldn't generate a response.",
          products: Array.isArray(data.products)
            ? data.products
            : [],
          suggestions: Array.isArray(data.suggestions)
            ? data.suggestions
            : [],
          timestamp: new Date(),
        };

        setMessages((prev) => [
          ...prev,
          assistantMessage,
        ]);
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: uniqueId(),
            role: "assistant",
            content:
              "I'm having trouble connecting right now. Please try again in a moment.",
            timestamp: new Date(),
          },
        ]);
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, uniqueId]
  );

  const handleSendMessage = useCallback(() => {
    handleSendMessageWithText(input);
  }, [input, handleSendMessageWithText]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSendMessage();
      }
    },
    [handleSendMessage]
  );

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-[#e8e7df] bg-[#fffefa] shadow-[0_12px_45px_rgba(35,53,40,0.055)]">

      {/* Workspace header */}
      <div className="flex items-center justify-between border-b border-[#eeede6] px-5 py-4 sm:px-7">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#19382b] text-white">
            <Sparkles size={18} strokeWidth={1.8} />
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold tracking-[-0.02em] text-[#24372b]">
              EcoSage Assistant
            </h3>

            <div className="mt-1 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#779777]" />
              <span className="text-[11px] text-[#8b9087]">
                Your sustainable living guide
              </span>
            </div>
          </div>
        </div>

        <div className="hidden items-center gap-1.5 rounded-full border border-[#e8ebe3] bg-[#f8f9f5] px-3 py-1.5 sm:flex">
          <Leaf size={12} className="text-[#58765a]" />
          <span className="text-[10px] font-medium tracking-wide text-[#617361]">
            ECO INTELLIGENCE
          </span>
        </div>
      </div>

      {/* Conversation */}
      <div
        ref={containerRef}
        aria-live="polite"
        className="chat-messages-container flex max-h-[620px] min-h-[380px] flex-col gap-7 overflow-y-auto bg-[#fffefa] px-4 py-7 sm:min-h-[440px] sm:px-7 sm:py-9"
      >
        {messages.map((message) => {
          const isUser = message.role === "user";

          return (
            <div
              key={message.id}
              className={`flex w-full items-start gap-3 sm:gap-4 ${
                isUser ? "flex-row-reverse" : ""
              }`}
            >
              {/* Avatar */}
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  isUser
                    ? "bg-[#eae8df] text-[#777466]"
                    : "bg-[#19382b] text-white"
                }`}
              >
                {isUser ? (
                  <User size={15} strokeWidth={1.8} />
                ) : (
                  <Bot size={16} strokeWidth={1.8} />
                )}
              </div>

              {/* Message content */}
              <div
                className={`flex min-w-0 max-w-[88%] flex-col sm:max-w-[82%] ${
                  isUser ? "items-end" : "items-start"
                }`}
              >
                <span className="mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a096]">
                  {isUser ? "You" : "EcoSage"}
                </span>

                <div
                  className={`rounded-2xl px-4 py-3.5 sm:px-5 ${
                    isUser
                      ? "rounded-tr-sm bg-[#19382b] text-white"
                      : "rounded-tl-sm border border-[#eeede6] bg-white text-[#41483f]"
                  }`}
                >
                  <p className="whitespace-pre-wrap text-[13px] leading-[1.85] sm:text-sm">
                    {message.content.trim()}
                  </p>
                </div>

                {/* Product recommendations */}
                {message.products &&
                  message.products.length > 0 && (
                    <div className="mt-5 w-full">
                      <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#898e83]">
                        Recommended for you
                      </p>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {message.products.map((product) => (
                          <ProductCard
                            key={product.id}
                            product={product}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                {/* Suggested questions */}
                {message.suggestions &&
                  message.suggestions.length > 0 && (
                    <div className="mt-5 w-full">
                      <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.13em] text-[#92958b]">
                        Continue exploring
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {message.suggestions.map(
                          (suggestion, index) => (
                            <button
                              key={`${message.id}-${index}`}
                              type="button"
                              disabled={isLoading}
                              onClick={() =>
                                handleSendMessageWithText(
                                  suggestion
                                )
                              }
                              className="rounded-full border border-[#e5e8df] bg-[#fafbf7] px-3.5 py-2 text-left text-[11px] leading-relaxed text-[#52644f] transition-all hover:border-[#aab9a4] hover:bg-[#f0f3eb] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {suggestion}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  )}
              </div>
            </div>
          );
        })}

        {/* Loading state */}
        {isLoading && (
          <div className="flex items-start gap-3 sm:gap-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#19382b] text-white">
              <Bot size={16} />
            </div>

            <div>
              <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a0a096]">
                EcoSage
              </span>

              <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm border border-[#eeede6] bg-white px-5 py-4">
                <span className="text-xs text-[#92958b]">
                  Thinking
                </span>

                <div className="flex items-center gap-1">
                  {[0, 1, 2].map((dot) => (
                    <span
                      key={dot}
                      className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#718b6d]"
                      style={{
                        animationDelay: `${dot * 130}ms`,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input area */}
      <div className="border-t border-[#eeede6] bg-[#fcfbf7] px-4 py-4 sm:px-7 sm:py-5">
        <div className="flex items-center gap-2 rounded-xl border border-[#e7e6dc] bg-white p-1.5 pl-4 transition-all focus-within:border-[#a9b7a3] focus-within:ring-2 focus-within:ring-[#19382b]/5">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything about sustainable living..."
            disabled={isLoading}
            aria-label="Message EcoSage AI Assistant"
            className="h-10 min-w-0 flex-1 bg-transparent text-[13px] text-[#354336] outline-none placeholder:text-[#a3a49b] disabled:opacity-60"
          />

          <button
            type="button"
            onClick={handleSendMessage}
            disabled={!input.trim() || isLoading}
            aria-label="Send message"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#19382b] text-white transition-all hover:bg-[#294b38] disabled:cursor-not-allowed disabled:bg-[#d9ddd4] disabled:text-[#92998e]"
          >
            <ArrowUp size={18} strokeWidth={2} />
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-[10px] leading-relaxed text-[#a0a096]">
            Explore better choices for everyday living.
          </p>

          <span className="shrink-0 text-[10px] text-[#aaa99f]">
            ENTER TO SEND
          </span>
        </div>
      </div>
    </div>
  );
}
