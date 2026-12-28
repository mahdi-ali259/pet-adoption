import { FavoriteBorder, Menu } from "@mui/icons-material";
import { FiLogOut } from "react-icons/fi";
import { Link, NavLink } from "react-router-dom";

const Navbar = ({ user, onLogout, favouritesCount, isFavouritesOpen, onOpenFavourites, isAdoptionRequestsOpen, onOpenAdoptionRequests }) => {
  return (
    <nav className="navbar navbar-expand-md custom-navbar sticky-top">
      <div className="container">

        <Link className="navbar-brand" to="/">
          Pawzy
        </Link>

        <div className="navbar-pet-controls order-md-2">
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" title="Toggle navigation" aria-label="Toggle navigation" aria-controls="navbarNav" aria-expanded="false">
            <span className="navbar-toggler-icon"><Menu aria-hidden="true" /></span>
          </button>
          <button
            type="button"
            className="navbar-favourites"
            onClick={onOpenFavourites}
            title="Open favourites"
            aria-label={`Open favourites, ${favouritesCount} saved`}
            aria-expanded={isFavouritesOpen}
            aria-controls="favourites-drawer"
          >
            <FavoriteBorder aria-hidden="true" />
            <span aria-hidden="true">{favouritesCount}</span>
          </button>
          <button
            type="button"
            className="navbar-logout"
            onClick={onLogout}
            title="Logout"
            aria-label={`Logout ${user.full_name}`}
          >
            <FiLogOut aria-hidden="true" />
          </button>
        </div>

        <div className="collapse navbar-collapse order-md-1" id="navbarNav">

          <ul className="navbar-nav me-auto">

            <li className="nav-item">
              <NavLink className="nav-link" to="/" end>
                Home
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className="nav-link" to="/Pets">
                Adopt
              </NavLink>

            </li>

            <li className="nav-item">
              <NavLink className="nav-link" to="/AddPet">
                Add Pet
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className="nav-link" to="/About">
                About
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className="nav-link" to="/Contact">
                Contact
              </NavLink>
            </li>

            {user.role === "admin" && (
              <li className="nav-item">
                <button
                  type="button"
                  className="nav-link"
                  onClick={onOpenAdoptionRequests}
                  aria-expanded={isAdoptionRequestsOpen}
                  aria-controls="adoption-requests-drawer"
                >
                  Adoption Requests
                </button>
              </li>
            )}

          </ul>

        </div>
      </div>
    </nav>
  );
};

export default Navbar;