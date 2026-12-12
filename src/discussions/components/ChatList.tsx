import Conversation from "./Conversation";

function ChatList() {
  return (
    <div className="flex flex-1 flex-col w-full">
      {[1, 2, 3, 4].map((conv) => (
        <Conversation />
      ))}
    </div>
  );
}

export default ChatList;
