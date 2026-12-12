import { Route, Routes } from "react-router";
import ProfileInformation from "./user/pages/ProfileInformation";

function App() {
  return (
    <div className="min-h-screen flex items-center justify-center text-white bg-background-global">
      <Routes>
        <Route path="/accueil" element={<ProfileInformation />}></Route>
      </Routes>
    </div>
  );
}

export default App;
