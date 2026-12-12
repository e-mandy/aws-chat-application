import Conversation from "./Conversation";

function ChatList() {
  return (
    <div className="flex flex-col overflow-y-auto w-full flex-1">
      {[1, 2, 3].map((conv) => (
        <Conversation />
      ))}
    </div>
  );
}

export default ChatList;
