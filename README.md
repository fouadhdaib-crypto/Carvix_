# CarVix

CarVix is a car parts marketplace with a React storefront, a seller workspace and an admin dashboard. Customers can save vehicles, filter parts by fitment, manage a cart and review orders.

![CarVix parts studio](FrontEnd/CarVix/src/design/studio.png)

## Project layout

| Folder | Contents |
| --- | --- |
| [FrontEnd/CarVix](FrontEnd/CarVix) | React 19, React Router, Vite 8, Three.js, CSS and the vehicle tour |
| [BackEnd](BackEnd) | Laravel 12, Sanctum, API routes, migrations, factories and seeders |

## Run locally

Install PHP 8.2 or newer with the database driver you plan to use, Composer, Node.js 22.12+ and npm. The following commands use PowerShell. Allow extra download time for the local tour frames and render previews.

```powershell
git clone https://github.com/fouadhdaib-crypto/Carvix_.git
cd Carvix_
cd BackEnd
composer install
Copy-Item .env.example .env
php artisan key:generate
```

In `BackEnd/.env`, set the following values. Use localhost consistently so the browser sends the session cookie to the API.

```dotenv
APP_NAME=CarVix
APP_URL=http://localhost:8000
FRONTEND_URL=http://localhost:5173
SANCTUM_STATEFUL_DOMAINS=localhost:5173,localhost:8000
SESSION_DOMAIN=null
DB_CONNECTION=sqlite
```

For a fresh development database, run the following from `BackEnd`. If using MySQL instead, configure the database credentials in `.env` and skip the SQLite file step.

```powershell
if (!(Test-Path database/database.sqlite)) { New-Item database/database.sqlite -ItemType File }
php artisan migrate
php artisan storage:link
php artisan serve --host=localhost --port=8000
```

In a second terminal, start from the repository root.

```powershell
cd FrontEnd/CarVix
npm ci
npm run dev -- --port 5173 --strictPort
```

Open [CarVix](http://localhost:5173/) or [browse parts](http://localhost:5173/shop/search).

### Optional demo catalog

Run these once on a fresh local database from `BackEnd`. The first command seeds users, sellers and vehicle data. The second adds sample products.

```powershell
php artisan db:seed
php artisan db:seed --class=CarBrandDemoProductSeeder
```

Demo prices, images and compatibility links are illustrative. Verify actual fitment before buying or installing parts. Simulated payments are disabled by default. Enable `SIMULATED_PAYMENTS_ENABLED=true` only for local demos. Demo orders can change stock.

## Main pages

| Area | Routes |
| --- | --- |
| Authentication | `/login`, `/register`, `/forgot-password`, `/admin/login` |
| Storefront | `/shop`, `/shop/search`, `/shop/garage`, `/shop/cart`, `/shop/checkout`, `/shop/orders` |
| Seller | `/seller/overview`, `/seller/products`, `/seller/orders` |
| Admin | `/admin/dashboard`, `/admin/products`, `/admin/sellers`, `/admin/users` |

Seller and admin areas require an account with the corresponding role. For the full route list, see [AppRouter](FrontEnd/CarVix/src/routes/AppRouter.jsx) and [Laravel API routes](BackEnd/routes/api.php).

## Checks

- From `FrontEnd/CarVix`, run `npm run lint` and `npm run build`.
- With Vite running and Chrome installed, use `npm run test:tour` and `npm run test:scroll`. These checks report HTTP errors, including guest session responses.
- From `BackEnd`, configure an isolated test database before running `php artisan test`.

Keep local environment files, database snapshots, session data and user uploads private. See the [tour credits](FrontEnd/CarVix/public/tour/credits.txt) and [parts image sources](BackEnd/public/images/parts/SOURCES.md).
