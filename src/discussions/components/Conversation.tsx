function Conversation() {
  return (
    <>
      <div className="p-4 mb-1 cursor-pointer hover:bg-blue-500/20 transition-colors">
        <div className="flex items-center gap-3">
          <div className="online">
            <div className="size-12 rounded-full">
              <img src="/avatar.png" />
            </div>
          </div>
          <h4 className="text-slate-200 font-medium truncate">John Doe</h4>
        </div>
      </div>
    </>
  );
}

export default Conversation;
