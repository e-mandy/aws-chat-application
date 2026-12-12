import { useEffect, useRef } from "react";
import MessagesHeader from "./MessagesHeader";
import MessageInput from "./MessageInput";
import { useMessages } from "../hooks/messages.hooks";

const MessagesContainer = () => {
  const messageEndRef = useRef<null | HTMLDivElement>(null);
  const { me, selected, messages } = useMessages();

  // Défilement automatique vers le dernier message
  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, selected]);

  return (
    <div className="flex flex-col h-full w-full">
      <MessagesHeader />
      <div className="flex-1 px-6 overflow-y-auto py-8">
        <div className="mx-auto space-y-6">
          {messages.map((m, i) => (
            <div
              key={m.timestamp + i}
              className={`chat ${m.from === me ? "chat-end" : "chat-start"}`}
            >
              <div className="chat-bubble relative bg-cyan-600 text-white">
                {m.message}
              </div>
              <div className="chat-footer text-xs opacity-50">
                {new Date(m.timestamp).toLocaleTimeString()}
              </div>
            </div>
          ))}
          {/** Scroll target */}
          <div ref={messageEndRef} />
        </div>
      </div>
      <MessageInput />
    </div>
  );
};

export default MessagesContainer;
