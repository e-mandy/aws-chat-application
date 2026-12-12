function Profile() {
  return (
    <div className="flex items-center gap-4 pl-2 py-4">
      <div className="avatar avatar-online">
        <div className="rounded-full size-14 overflow-hidden">
          <img src="/avatar.png" alt="" />
        </div>
      </div>
      <div>
        <p className="text-lg">John Doe</p>
        <span className="text-xs text-green-400">Connecté</span>
      </div>
    </div>
  );
}

export default Profile;
