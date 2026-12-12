import { useEffect, useRef } from "react";
import MessagesHeader from "./MessagesHeader";
import MessageInput from "./MessageInput";

const MessagesContainer = () => {
  const messageEndRef = useRef<null | HTMLDivElement>(null);

  useEffect(() => {
    if (messageEndRef.current) {
      messageEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, []);
  return (
    <div className="flex flex-col h-full w-full">
      <MessagesHeader />
      <div className="flex-1 px-6 overflow-y-auto py-8">
        <div className="mx-auto space-y-6">
          <div className="chat chat-end">
            <div className="chat-bubble relative bg-cyan-600 text-white">
              Hey bro
            </div>
          </div>
          <div className="chat chat-start">
            <div className="chat-bubble relative bg-cyan-600 text-white">
              Hey bro
            </div>
          </div>
          {/** Scroll target */}
          <div ref={messageEndRef} />
        </div>
      </div>
      <MessageInput />
    </div>
  );
};

export default MessagesContainer;
