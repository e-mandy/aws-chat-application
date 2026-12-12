import { User } from "lucide-react";

const ProfileInformation = () => {
  return (
    <div className="max-w-120 bg-background-global/50 shadow-sm shadow-white rounded-lg flex flex-col items-center px-6 py-10">
      <div className="size-14 rounded-full overflow-hidden mb-4">
        <img
          src="/avatar.png"
          alt="Logo accueil"
          className="size-full object-cover"
        />
      </div>
      <h1 className="uppercase font-medium font-anton text-2xl mb-10">
        Bienvenue sur <span className="text-blue-500">ESGI - Chat</span>
      </h1>

      <div>
        <p className="text-justify mb-4 font-medium">
          Inscrivez votre nom de profil (pseudonyme) pour vous identifier sur
          l'espace.
        </p>
        <div className="flex gap-2 border group checked:border-2 focus:border-blue-500 rounded-lg py-3 px-2">
          <User />
          <input
            type="text"
            placeholder="Entrez votre pseudo"
            className="flex-1 outline-none placeholder:font-poppins-sans"
          />
        </div>
      </div>
    </div>
  );
};

export default ProfileInformation;
