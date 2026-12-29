# Pawzy

Pawzy is a responsive pet-adoption website that helps people discover pets and find them loving homes. Users can browse animals, view their details, save favourites, and add a pet to the listings.

## Main features

- Three featured pets on Home: Max, Luna, and Rocky.
- Pet listings with animal-type filters and individual details.
- Favourite hearts and a drawer for viewing saved pets.
- An Add Pet form with validation and an optional local photo.
- A Contact form that validates entries and shows a local confirmation alert.
- A demo login screen and layouts for desktop and mobile.
- A visual Support section for adoption, donations, and fostering; its actions are planned for later.

This is an **individual Phase 1 frontend project**. Added pets, favourites, and login status reset on refresh. There is no real authentication or message delivery. Backend integration is planned for a later phase.

## Technologies

React, JavaScript, HTML, CSS, React Router, Bootstrap, Material UI Icons, React Icons, and Nunito. Development and builds use `react-scripts` (Create React App).

## Run locally

Install Node.js 20 or newer and npm, then run:

```bash
git clone https://github.com/mahdi-ali259/pet-adoption.git
cd pet-adoption
npm ci
npm start
```

Open `http://localhost:3000`. Sign up or log in with an existing account once the backend is running.

Create a production build:

```bash
npm run build
```

The build is saved in `build/`.

## Deployment setup

- **Railway:** Use `server/` as the service root and run `npm start`. Set `NODE_ENV=production`, `SESSION_SECRET`, and the five database variables `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` in Railway. The database must already contain the Pawzy schema and seed data. On startup, the session store creates its `sessions` table if needed.
- **GitHub Pages:** Set the Pages source to GitHub Actions and add a repository variable named `REACT_APP_API_URL` with the public HTTPS API URL. Run the **Deploy Pawzy to GitHub Pages** workflow manually. Pages routes use URLs such as `/pet-adoption/#/pets`.
- **Uploads:** The original pet photos ship with the backend. Preserve new uploads on a persistent volume for production. If mounting a volume over `server/uploads`, copy the original photos into it so their database references continue to work.

## UI screenshots

![Home page on desktop.](docs/screenshots/home-desctop.png)

Home page on desktop.

![Pet listings and animal-type filters.](docs/screenshots/pets-desctop.png)

Pet listings and animal-type filters.

![Details of a selected pet.](docs/screenshots/pet-details.png)

Details of a selected pet.

![Form for adding a pet.](docs/screenshots/add-pet.png)

Form for adding a pet.

![Saved pets in the favourites drawer.](docs/screenshots/favourites.png)

Saved pets in the favourites drawer.

![Home page on mobile.](docs/screenshots/home-mobile.png)

Home page on mobile.

## Links

- [GitHub repository](https://github.com/mahdi-ali259/pet-adoption)
- [Pawzy live website](https://pawzy-pets.vercel.app)

## Submission

- **Author:** Mahdi Ali
- **Course:** CSCI426 Advanced Web Programming
- **Instructor:** Ghadir Khalil
- **Project:** Individual Phase 1 frontend submission

## Credits

Nunito is loaded through Google Fonts. Icons come from Material UI Icons and React Icons. Responsive layout uses Bootstrap.
