"use client";

import type React from "react";
import { useState } from "react";
import { useChat } from "@ai-sdk/react";
import { GlobeIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputButton,
  PromptInputModelSelect,
  PromptInputModelSelectContent,
  PromptInputModelSelectItem,
  PromptInputModelSelectTrigger,
  PromptInputModelSelectValue,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
} from "@/components/ai-elements/prompt-input";
import { Response } from "@/components/ai-elements/response";
import {
  Source,
  Sources,
  SourcesContent,
  SourcesTrigger,
} from "@/components/ai-elements/source";
import {
  Reasoning,
  ReasoningContent,
  ReasoningTrigger,
} from "@/components/ai-elements/reasoning";
import { Loader } from "@/components/ai-elements/loader";

const models = [
  {
    name: "Google Gemini 2.0 Flash",
    value: "google/gemini-2.0-flash",
  },
  {
    name: "GPT 4o",
    value: "openai/gpt-4o",
  },
];

export function Chat() {
  const [input, setInput] = useState("");
  const [model, setModel] = useState<string>(models[0].value);
  const [webSearch, setWebSearch] = useState(false);
  const { messages, sendMessage, status } = useChat();
  const hasMessages = messages.length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      sendMessage(
        { text: input },
        {
          body: {
            model: model,
            webSearch: webSearch,
          },
        }
      );
      setInput("");
    }
  };

  return (
    <div className="relative p-6 h-screen">
      {/* Background */}
      <div
        className={cn(
          "absolute inset-0 transition-opacity duration-700 ease-in-out",
          hasMessages ? "opacity-0 pointer-events-none" : "opacity-100"
        )}
      >
        <picture className="absolute inset-0 h-full w-full overflow-hidden">
          <img
            className="absolute inset-0 h-full w-full scale-[1.02] object-cover opacity-50 blur-2xl dark:opacity-30"
            alt=""
            aria-hidden="true"
            src="/gpt5-gradient.png?height=1080&width=1920"
            loading="eager"
            fetchPriority="high"
          />
          <div className="absolute inset-0 h-full w-full bg-gradient-to-b from-transparent to-white dark:to-black" />
        </picture>
      </div>
      {/* Chat container */}
      <div className="relative max-w-4xl mx-auto z-10 flex flex-col-reverse h-full pb-32">
        <Conversation className="flex-1 overflow-y-auto">
          <ConversationContent>
            {messages.map((message) => (
              <div key={message.id}>
                {message.role === "assistant" && (
                  <Sources>
                    {message.parts.map((part, i) => {
                      if (part.type === "source-url") {
                        return (
                          <>
                            <SourcesTrigger
                              count={
                                message.parts.filter(
                                  (p) => p.type === "source-url"
                                ).length
                              }
                            />
                            <SourcesContent key={`${message.id}-${i}`}>
                              <Source
                                key={`${message.id}-${i}`}
                                href={part.url}
                                title={part.url}
                              />
                            </SourcesContent>
                          </>
                        );
                      }
                      return null;
                    })}
                  </Sources>
                )}
                <Message from={message.role}>
                  <MessageContent>
                    {message.parts.map((part, i) => {
                      switch (part.type) {
                        case "text":
                          return (
                            <Response key={`${message.id}-${i}`}>
                              {part.text}
                            </Response>
                          );
                        case "reasoning":
                          return (
                            <Reasoning
                              key={`${message.id}-${i}`}
                              className="w-full"
                              isStreaming={status === "streaming"}
                            >
                              <ReasoningTrigger />
                              <ReasoningContent>{part.text}</ReasoningContent>
                            </Reasoning>
                          );
                        default:
                          return null;
                      }
                    })}
                  </MessageContent>
                </Message>
              </div>
            ))}
            {status === "submitted" && <Loader />}
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>
        <div>
          {!hasMessages && (
            <div
              className="flex flex-col items-center justify-center text-center px-6 pt-32 pb-3 transition-opacity duration-700 ease-in-out space-y-3
            "
            >
              <h1 className="text-[28px] leading-[34px] font-normal tracking-[0.38px]">
                AI Elements
              </h1>
              <p className="text-white/50 max-w-md text-center text-base leading-[24px] font-normal tracking-[-0.32px] text-balance">
                AI Elements offers prebuilt, composable React components for
                building fast, customizable AI interfaces with ease.
              </p>
            </div>
          )}
          <div
            className={cn(
              "transition-all duration-700 ease-in-out",
              hasMessages
                ? "fixed bottom-0 left-0 right-0 p-4 bg-background"
                : "mt-4"
            )}
          >
            <div className={cn("max-w-4xl mx-auto", hasMessages && "px-2")}>
              <PromptInput onSubmit={handleSubmit}>
                <PromptInputTextarea
                  onChange={(e) => setInput(e.target.value)}
                  value={input}
                />
                <PromptInputToolbar>
                  <PromptInputTools>
                    <PromptInputButton
                      variant={webSearch ? "default" : "ghost"}
                      onClick={() => setWebSearch(!webSearch)}
                    >
                      <GlobeIcon size={16} />
                      <span>Search</span>
                    </PromptInputButton>
                    <PromptInputModelSelect
                      onValueChange={(value) => {
                        setModel(value);
                      }}
                      value={model}
                    >
                      <PromptInputModelSelectTrigger>
                        <PromptInputModelSelectValue />
                      </PromptInputModelSelectTrigger>
                      <PromptInputModelSelectContent>
                        {models.map((model) => (
                          <PromptInputModelSelectItem
                            key={model.value}
                            value={model.value}
                          >
                            {model.name}
                          </PromptInputModelSelectItem>
                        ))}
                      </PromptInputModelSelectContent>
                    </PromptInputModelSelect>
                  </PromptInputTools>
                  <PromptInputSubmit disabled={!input} status={status} />
                </PromptInputToolbar>
              </PromptInput>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
