import { useState } from "react";
import axios from "axios";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Pets, { pets } from "./pages/Pets";
import FavouritesDrawer from "./components/FavouritesDrawer";
import AddPet from "./pages/AddPet";
import About from "./pages/About";
import Contact from "./pages/Contact";
import ScrollToTop from "./components/ScrollToTop";
import "./styles/style.css";

const App = () => {
  const [addedPets, setAddedPets] = useState([]);
  const [user, setUser] = useState(null);
  const [requestedPetId, setRequestedPetId] = useState(null);
  const [favourites, setFavourites] = useState([]);
  const [isFavouritesOpen, setIsFavouritesOpen] = useState(false);

  const favouritePets = [...pets, ...addedPets].filter((pet) => favourites.includes(pet.id));

  const handleToggleFavourite = (id) => {
    setFavourites((previousFavourites) =>
      previousFavourites.includes(id)
        ? previousFavourites.filter((petId) => petId !== id)
        : [...previousFavourites, id]
    );
  };

  const handlePetRequest = (id) => {
    setRequestedPetId(id);
  };

  const handlePetRequestConsumed = () => {
    setRequestedPetId(null);
  };

  const handleLogout = async () => {
    try {
      await axios.post("http://localhost:5001/logout", {}, { withCredentials: true });
    } catch (error) {
      // A 401 means the server session has already ended.
      if (error.response?.status !== 401) {
        alert(error.response?.data?.message || "Could not log out. Please try again.");
        return;
      }
    }

    setUser(null);
    setAddedPets([]);
    setRequestedPetId(null);
    setFavourites([]);
    setIsFavouritesOpen(false);
  };

  const handleAddPet = (pet) => {
    setAddedPets((previousPets) => [
      ...previousPets,
      { ...pet, id: `added-${previousPets.length + 1}` }
    ]);
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <BrowserRouter>
        {user ? (
          <>
            <ScrollToTop />
            <Navbar
              user={user}
              onLogout={handleLogout}
              favouritesCount={favourites.length}
              isFavouritesOpen={isFavouritesOpen}
              onOpenFavourites={() => setIsFavouritesOpen(true)}
            />
            <main className="flex-grow-1 back">
              <Routes>
                <Route path="/" element={<Home
                  onSelectPet={handlePetRequest}
                  favourites={favourites}
                  onToggleFavourite={handleToggleFavourite}
                />} />
                <Route path="/about" element={<About />} />
                <Route path="/pets" element={
                  <Pets
                    favourites={favourites}
                    onToggleFavourite={handleToggleFavourite}
                    addedPets={addedPets}
                    requestedPetId={requestedPetId}
                    onPetRequestConsumed={handlePetRequestConsumed}
                  />
                } />
                <Route path="/addpet" element={<AddPet onAddPet={handleAddPet} />} />
                <Route path="/contact" element={<Contact />} />
              </Routes>
            </main>
            <Footer />
            <FavouritesDrawer
              isOpen={isFavouritesOpen}
              onOpenChange={setIsFavouritesOpen}
              pets={favouritePets}
              onRemove={handleToggleFavourite}
              onSelectPet={handlePetRequest}
            />
          </>
        ) : (
          <Login onLogin={setUser} />
        )}
      </BrowserRouter>
    </div>
  );
};

export default App;
