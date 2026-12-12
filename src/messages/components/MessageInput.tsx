import { SendHorizontal } from "lucide-react";
import { useState } from "react";
import { useMessages } from "../hooks/messages.hooks";

const MessageInput = () => {
  const [text, setText] = useState("");
  const { selected, sendMessage } = useMessages();

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sendMessage(text)) setText("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center gap-2 px-4 py-4 bg-background-global/95"
    >
      <input
        type="text"
        value={text}
        placeholder={`Message à ${selected}…`}
        className="flex-1 border rounded-lg py-3 px-3 outline-none focus:border-blue-500"
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setText(e.target.value)
        }
      />
      <button
        type="submit"
        disabled={!text.trim()}
        className="bg-blue-600 p-3 rounded-lg cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
      >
        <SendHorizontal />
      </button>
    </form>
  );
};

export default MessageInput;
