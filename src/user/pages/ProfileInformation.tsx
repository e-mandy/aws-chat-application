import { User2 } from "lucide-react";
import { useState } from "react";
import { useUser } from "../hooks/user.hooks";

const ProfileInformation = () => {
  const [pseudo, setPseudo] = useState<string>("");
  const { create_user, isConnecting } = useUser();

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    const success = await create_user({ username: pseudo });
    if (success) setPseudo("");
  };

  return (
    <div className="max-w-120 bg-background-global/50 shadow-sm shadow-white rounded-lg flex flex-col items-center px-6 py-10">
      <div className="size-14 rounded-full overflow-hidden mb-4">
        <img
          src="/avatar.png"
          alt="Logo accueil"
          className="size-full object-cover"
        />
      </div>
      <h1 className="uppercase font-anton text-2xl mb-10">
        Bienvenue sur <span className="text-blue-500">ESGI - Chat</span>
      </h1>

      <form onSubmit={handleSubmit}>
        <p className="text-justify mb-4 text-sm font-bold">
          Inscrivez votre nom de profil (pseudonyme) pour vous identifier sur
          l'espace.
        </p>
        <div className="flex gap-2 border group checked:border-2 focus:border-blue-500 rounded-lg py-3 px-2 mb-6">
          <User2 />
          <input
            type="text"
            placeholder="Entrez votre pseudo"
            value={pseudo}
            className="flex-1 outline-none placeholder:font-poppins-sans"
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setPseudo(e.target.value)
            }
          />
        </div>

        <button
          type="submit"
          disabled={isConnecting}
          className="w-full bg-blue-600 py-2 rounded-lg font-bold cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isConnecting ? "Connexion..." : "Soumettre"}
        </button>
      </form>
    </div>
  );
};

export default ProfileInformation;
