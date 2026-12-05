# Food Truck Finder

[![CI](https://github.com/wubeZ/food_truck_finder/actions/workflows/ci.yml/badge.svg)](https://github.com/wubeZ/food_truck_finder/actions/workflows/ci.yml)

Food Truck Finder is a website that shows the food trucks and carts closest to you in San Francisco, what they sell, and where they park on a map. It uses the city's public permit records.

Under the hood it is a Django app that stores the city's permit data in MongoDB and finds the nearest trucks with a geospatial query.

![Clicking Near My Location, seeing the six closest trucks, then opening one to see its food items and where it parks on a map](docs/demo.gif)

| Home page | Trucks near you | Details |
| --- | --- | --- |
| ![Home page with location and name search](docs/screenshots/home.png) | ![Search results for the six closest trucks](docs/screenshots/nearby.png) | ![Details page with the truck's food items and a map of where it parks](docs/screenshots/details.png) |

## Quick start

You need [Docker](https://docs.docker.com/get-docker/) with Docker Compose.

```bash
git clone https://github.com/wubeZ/food_truck_finder.git
cd food_truck_finder
docker compose up --build
```

Open http://localhost:8000. Compose starts MongoDB, imports the bundled data, and serves the app. Stop it with `docker compose down`.

### Without Docker

You need Python 3.12 or newer and a running MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas)).

```bash
python -m venv .venv
source .venv/bin/activate        # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # then set MONGO_URL if MongoDB is not on localhost:27017
cd food_truck_finder
python manage.py import_csv
python manage.py runserver
```

Open http://localhost:8000.

## How it works

- **Data.** `food_truck_finder/data/food-truck-data.csv` is a copy of San Francisco's [Mobile Food Facility Permit](https://data.sf.gov/Economy-and-Community/Mobile-Food-Facility-Permit/rqzj-sfat) dataset, added to the repo in March 2024. `python manage.py import_csv` skips rows without coordinates, splits the food items and opening hours into lists, and replaces the `food_truck` collection in one step. It reads the whole file before deleting anything, so a bad file leaves the existing data in place.
- **Near My Location.** The browser asks for your location, and the app runs a MongoDB `$geoNear` query on a 2dsphere index. It returns the six closest trucks with an `APPROVED` permit, sorted by distance.
- **Search by name.** A case-insensitive partial match, so "leo" finds "Leo's Hot Dogs".
- **Details page.** Shows the truck's address, permit, food items and hours, and a [Leaflet](https://leafletjs.com/) map with OpenStreetMap tiles. If you share your location and are within 50 km, the map shows you too.

The code lives in `food_truck_finder/`. The views and model are in `food_trucks/`, and the import and parsing code is in `utils/`.

## Loading current city data

The import command takes any CSV export of the dataset:

```bash
curl -L -o latest.csv "https://data.sf.gov/api/views/rqzj-sfat/rows.csv?accessType=DOWNLOAD"
python manage.py import_csv latest.csv
```

San Francisco permits expire every November 15. While renewals are pending, the city's data can list no `APPROVED` permits at all (true in December 2026), and then Near My Location finds nothing. Name search and the details pages still work. The bundled 2024 snapshot has 131 approved trucks with valid coordinates.

## Tests

```bash
pip install -r requirements-dev.txt
cd food_truck_finder
pytest
```

The tests need MongoDB. They use the database from `MONGO_URL` with `_test` added to its name, and drop it at the end, so your app data is not touched. GitHub Actions runs the tests against a MongoDB container and also starts the Docker Compose stack to check that search returns results.

## Changing the styles

The compiled Tailwind CSS is committed, so you only need Node.js to change styles:

```bash
npm install
npm run dev
```

## Tech stack

Django 6.1, MongoDB 9 with mongoengine, Leaflet, Tailwind CSS, pytest, Docker Compose, and GitHub Actions.

## Medium article

I wrote about building this project in [Exploring San Francisco's Street Food Scene with Food Truck Finder](https://medium.com/@wubshet/exploring-san-franciscos-street-food-scene-with-food-truck-finder-2c2a6c05f954). The article describes the code as of March 2024, which is kept at the [`medium-article-2024`](https://github.com/wubeZ/food_truck_finder/tree/medium-article-2024) tag.

Changes since then:

- Updated to Django 6.1 and the current MongoDB driver, and removed unused packages.
- Fixed Near My Location, which returned no results because the geospatial index was never created.
- Fixed the details map, which stayed blank when a visitor blocked location access.
- Fixed name search to match partial names in any case.
- Added Docker Compose, a test database, and a CI workflow that needs no secrets.

## License

[MIT](LICENSE)

## Contact

Wubshet Zeleke, [wubezeleke@gmail.com](mailto:wubezeleke@gmail.com)
