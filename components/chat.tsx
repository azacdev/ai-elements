"use client";

import type React from "react";
import { useState } from "react";
import { useChat } from "@ai-sdk/react";

import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent } from "@/components/ai-elements/message";
import {
  PromptInput,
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
    name: "Google Gemini 2.0",
    value: "google/gemini-2.0-flash",
  },
  {
    name: "GPT 4o",
    value: "openai/gpt-4o",
  },
];

const ChatBotDemo = () => {
  const [input, setInput] = useState("");
  const [model, setModel] = useState<string>(models[0].value);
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
          },
        }
      );
      setInput("");
    }
  };

  return (
    <div className="relative h-screen w-full overflow-hidden">
      <div
        className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
          hasMessages ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        <picture className="absolute inset-0 h-full w-full overflow-hidden">
          <img
            className="absolute inset-0 h-full w-full scale-[1.02] object-cover opacity-50 blur-2xl dark:opacity-30"
            alt=""
            aria-hidden="true"
            src="/gpt5-gradient.png"
            loading="eager"
            fetchPriority="high"
          />
          <div className="absolute inset-0 h-full w-full bg-gradient-to-b from-transparent to-white dark:to-black"></div>
        </picture>
      </div>

      <div
        className={`flex flex-col items-center justify-center text-center px-6 transition-all duration-700 ease-in-out ${
          hasMessages
            ? "opacity-0 translate-y-8 pointer-events-none"
            : "opacity-100 translate-y-0 pt-32"
        }`}
      >
        <h1 className="text-[28px] leading-[34px] font-normal tracking-[0.38px]">
          SDK Element
        </h1>
        <p className="text-token-text-secondary dark:text-token-text-tertiary max-w-md text-center text-base leading-[24px] font-normal tracking-[-0.32px] text-balance">
          ChatGPT now has our smartest, fastest, most useful model yet, with
          thinking built in — so you get the best answer, every time.
        </p>
      </div>

      {/* Main content area */}
      <div className="relative z-10 h-full flex flex-col">
        <div
          className={`flex-1 transition-all duration-700 ease-in-out ${
            hasMessages
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-4 pointer-events-none"
          }`}
        >
          {hasMessages && (
            <div className="max-w-4xl mx-auto px-6 pt-6 h-full">
              <Conversation className="h-full">
                <ConversationContent>
                  {messages.map((message) => (
                    <div key={message.id}>
                      {message.role === "assistant" && (
                        <Sources>
                          {message.parts.map((part, i) => {
                            switch (part.type) {
                              case "source-url":
                                return (
                                  <>
                                    <SourcesTrigger
                                      count={
                                        message.parts.filter(
                                          (part) => part.type === "source-url"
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
                          })}
                        </Sources>
                      )}
                      <Message from={message.role} key={message.id}>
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
                                    <ReasoningContent>
                                      {part.text}
                                    </ReasoningContent>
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
            </div>
          )}
        </div>

        {/* Prompt input area */}
        <div
          className={`transition-all duration-700 ease-in-out ${
            hasMessages
              ? "relative max-w-4xl mx-auto w-full px-6 pb-6"
              : "absolute inset-x-0 top-[5%] max-w-2xl mx-auto px-6"
          }`}
        >
          <PromptInput onSubmit={handleSubmit} className="w-full">
            <PromptInputTextarea
              onChange={(e) => setInput(e.target.value)}
              value={input}
              placeholder="Ask anything"
              className="bg-gray-800/90 border-gray-700 text-white placeholder:text-gray-400 backdrop-blur-sm"
            />
            <PromptInputToolbar>
              <PromptInputTools>
                <PromptInputModelSelect
                  onValueChange={(value) => {
                    setModel(value);
                  }}
                  value={model}
                >
                  <PromptInputModelSelectTrigger className="bg-transparent border-gray-700 text-gray-300">
                    <PromptInputModelSelectValue />
                  </PromptInputModelSelectTrigger>
                  <PromptInputModelSelectContent className="bg-gray-800 border-gray-700">
                    {models.map((model) => (
                      <PromptInputModelSelectItem
                        key={model.value}
                        value={model.value}
                        className="text-gray-300 hover:bg-gray-700"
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
  );
};

export default ChatBotDemo;
