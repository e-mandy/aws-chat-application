import type { Conversation as ConversationType } from "../store/conversation.store";

interface ConversationProps {
  conversation: ConversationType;
  isSelected: boolean;
  onClick: () => void;
}

function Conversation({ conversation, isSelected, onClick }: ConversationProps) {
  return (
    <div
      onClick={onClick}
      className={`p-4 mb-1 cursor-pointer hover:bg-blue-500/20 transition-colors ${
        isSelected ? "bg-blue-500/30" : ""
      }`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`avatar ${conversation.online ? "avatar-online" : "avatar-offline"}`}
        >
          <div className="size-12 rounded-full">
            <img src="/avatar.png" alt={conversation.username} />
          </div>
        </div>
        <h4 className="text-slate-200 font-medium truncate">
          {conversation.username}
        </h4>
      </div>
    </div>
  );
}

export default Conversation;
