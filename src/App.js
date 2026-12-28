import { useState, useEffect } from "react";
import axios from "axios";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Pets from "./pages/Pets";
import FavouritesDrawer from "./components/FavouritesDrawer";
import AdoptionRequestsDrawer from "./components/AdoptionRequestsDrawer";
import AddPet from "./pages/AddPet";
import About from "./pages/About";
import Contact from "./pages/Contact";
import ScrollToTop from "./components/ScrollToTop";
import "./styles/style.css";

const formatPet = (pet) => {
  const image = pet.image_path
    ? "http://localhost:5001/uploads/" + pet.image_path
    : null;

  return {
    ...pet,
    image,
    description: pet.short_description || pet.type,
    fullDescription: pet.full_description,
    subtitle: `${pet.age} • ${pet.short_description || pet.type}`
  };
};

const App = () => {
  const [pets, setPets] = useState([]);
  const [petsMessage, setPetsMessage] = useState("Loading pets...");
  const [user, setUser] = useState(null);
  const [requestedPetId, setRequestedPetId] = useState(null);
  const [favouritePets, setFavouritePets] = useState([]);
  const [activeDrawer, setActiveDrawer] = useState(null);

  const getPets = async () => {
    try {
      const response = await axios.get("http://localhost:5001/pets", { withCredentials: true });
      setPets(response.data.map(formatPet));
      setPetsMessage("");
    } catch (error) {
      setPetsMessage(error.response?.data?.message || "Could not load pets.");
    }
  };

  const getFavourites = async () => {
    try {
      const response = await axios.get("http://localhost:5001/favourites", {
        withCredentials: true
      });
      setFavouritePets(response.data.map(formatPet));
    } catch (error) {
      alert(error.response?.data?.message || "Could not load favourites.");
    }
  };

  useEffect(() => {
    if (user) {
      getPets();
      getFavourites();
    }
  }, [user]);

  const favourites = favouritePets.map((pet) => pet.id);

  const handleRemoveFavourite = async (id) => {
    try {
      await axios.delete(`http://localhost:5001/favourites/${id}`, {
        withCredentials: true
      });
      await getFavourites();
    } catch (error) {
      alert(error.response?.data?.message || "Could not remove favourite.");
    }
  };

  const handleToggleFavourite = async (id) => {
    if (favourites.includes(id)) {
      await handleRemoveFavourite(id);
      return;
    }

    try {
      await axios.post("http://localhost:5001/favourites", { pet_id: id }, {
        withCredentials: true
      });
      await getFavourites();
    } catch (error) {
      alert(error.response?.data?.message || "Could not add favourite.");
    }
  };

  const handlePetsChanged = async () => {
    await getPets();
    await getFavourites();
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
    setPets([]);
    setPetsMessage("Loading pets...");
    setRequestedPetId(null);
    setFavouritePets([]);
    setActiveDrawer(null);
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
              isFavouritesOpen={activeDrawer === "favourites"}
              onOpenFavourites={() => setActiveDrawer("favourites")}
              isAdoptionRequestsOpen={activeDrawer === "adoptionRequests"}
              onOpenAdoptionRequests={() => setActiveDrawer("adoptionRequests")}
            />
            <main className="flex-grow-1 back">
              <Routes>
                <Route path="/" element={<Home
                  pets={pets}
                  petsMessage={petsMessage}
                  onSelectPet={handlePetRequest}
                  favourites={favourites}
                  onToggleFavourite={handleToggleFavourite}
                />} />
                <Route path="/about" element={<About />} />
                <Route path="/pets" element={
                  <Pets
                    user={user}
                    onPetsChanged={handlePetsChanged}
                    favourites={favourites}
                    onToggleFavourite={handleToggleFavourite}
                    pets={pets}
                    petsMessage={petsMessage}
                    formatPet={formatPet}
                    requestedPetId={requestedPetId}
                    onPetRequestConsumed={handlePetRequestConsumed}
                  />
                } />
                <Route path="/addpet" element={<AddPet onAddPet={getPets} />} />
                <Route path="/contact" element={<Contact />} />
              </Routes>
            </main>
            <Footer />
            <FavouritesDrawer
              isOpen={activeDrawer === "favourites"}
              onOpenChange={setActiveDrawer}
              pets={favouritePets}
              onRemove={handleRemoveFavourite}
              onSelectPet={handlePetRequest}
            />
            {user.role === "admin" && activeDrawer === "adoptionRequests" && (
              <AdoptionRequestsDrawer
                onDrawerChange={setActiveDrawer}
                onRequestUpdated={handlePetsChanged}
              />
            )}
          </>
        ) : (
          <Login onLogin={setUser} />
        )}
      </BrowserRouter>
    </div>
  );
};

export default App;
