
import { useState, useEffect, createContext, useContext } from 'react';
import {Routes,Route,Navigate,NavLink,useNavigate} from 'react-router-dom';

import { api } from './api';

import { Login,Register,FarmerDash,AddProduct, Orders,Profile,Marketplace, MyBids,Weather,Admin,ProfitCalculator} from './pages.jsx';

export const Auth = createContext();

export const useAuth = () => useContext(Auth);


// ==================================================
// WEATHER WIDGET
// ==================================================

function Weather24({ big = false }) {
  const [weather, setWeather] = useState({
    t: 25,
    h: 60,
    s: 5
  });

  useEffect(() => {
    const url =
      'https://api.open-meteo.com/v1/forecast' +
      '?latitude=22.72' +
      '&longitude=75.86' +
      '&current=temperature_2m,relative_humidity_2m,wind_speed_10m';

    fetch(url)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Weather request failed');
        }

        return response.json();
      })
      .then((data) => {
        setWeather({
          t: Math.round(data.current.temperature_2m),
          h: data.current.relative_humidity_2m,
          s: data.current.wind_speed_10m
        });
      })
      .catch(() => {
        // Keep the default weather values if the API fails.
      });
  }, []);

  return (
    <div className={`weather ${big ? 'big' : ''}`}>
      <small>WEATHER</small>

      <b>☀ {weather.t}°C</b>

      <small>Indore</small>

      <small>
        💧 {weather.h}% · 💨 {weather.s} km/h
      </small>
    </div>
  );
}

export { Weather24 };


// ==================================================
// MAIN APPLICATION LAYOUT
// ==================================================

function Shell({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Navigation links depend on the logged-in user's role.
  const links =
    user.role === 'farmer'
      ? [
          ['/', 'My Products'],
          ['/add', 'Add Organic Crop'],
          ['/calculator', 'Profit Calculator'],
          ['/orders', 'Orders'],
          ['/weather', 'Weather'],
          ['/profile', 'Profile']
        ]
      : user.role === 'admin'
        ? [
            ['/', 'Admin Panel'],
            ['/orders', 'Orders']
          ]
        : [
            ['/', 'Marketplace'],
            ['/bids', 'My Bids'],
            ['/orders', 'Orders'],
            ['/weather', 'Weather'],
            ['/profile', 'Profile']
          ];

  // Logout the user and return to the home route.
  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="shell">

      {/* Sidebar */}
      <aside>

        {/* Brand */}
        <div className="brand">
          <span className="logo">🌱</span>

          <div className="brand-text">
            <b>
              Krishi<em>Connect</em>
            </b>

            <span className="brand-sub">
              100% ORGANIC
            </span>
          </div>
        </div>

        {/* Navigation */}
        <small className="navlabel">
          NAVIGATION
        </small>

        {links.map(([path, label]) => (
          <NavLink
            key={path}
            to={path}
            end
            className={({ isActive }) =>
              'nav' + (isActive ? ' on' : '')
            }
          >
            {label}
          </NavLink>
        ))}

        {/* Flexible spacing */}
        <div className="grow" />

        {/* Live status */}
        <div className="live-status">
          <span className="live-dot" />
          <span>Live Organic Network</span>
        </div>

        {/* Weather widget */}
        <Weather24 />

        {/* Logged-in user details */}
        <div className="me">
          <span className="av">
            {user.name[0]}
          </span>

          <div>
            <b>{user.name}</b>
            <small>{user.email}</small>
          </div>
        </div>

        {/* Logout */}
        <button
          className="logout"
          onClick={handleLogout}
        >
          Logout
        </button>

      </aside>

      {/* Main page content */}
      <main>
        {children}
      </main>

    </div>
  );
}


// ==================================================
// MAIN APP COMPONENT
// ==================================================

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  // Restore the logged-in session on application startup.
  useEffect(() => {
    const token = localStorage.getItem('token');

    if (!token) {
      setReady(true);
      return;
    }

    api('/auth/me')
      .then((currentUser) => {
        setUser({
          ...currentUser,
          id: currentUser._id
        });
      })
      .catch(() => {
        localStorage.removeItem('token');
      })
      .finally(() => {
        setReady(true);
      });
  }, []);

  // Save login information.
  const login = ({ token, user: loggedInUser }) => {
    localStorage.setItem('token', token);
    setUser(loggedInUser);
  };

  // Clear login information.
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  // Wait until the saved session has been checked.
  if (!ready) {
    return null;
  }

  // Show authentication pages when the user is logged out.
  if (!user) {
    return (
      <Auth.Provider value={{ login }}>
        <Routes>
          <Route
            path="/register"
            element={<Register />}
          />

          <Route
            path="*"
            element={<Login />}
          />
        </Routes>
      </Auth.Provider>
    );
  }

  // Identify the user's role.
  const isFarmer = user.role === 'farmer';
  const isAdmin = user.role === 'admin';

  // Show the authenticated application.
  return (
    <Auth.Provider
      value={{
        user,
        setUser,
        logout
      }}
    >
      <Shell>
        <Routes>

          {/* Home page */}
          <Route
            path="/"
            element={
              isAdmin
                ? <Admin />
                : isFarmer
                  ? <FarmerDash />
                  : <Marketplace />
            }
          />

          {/* Farmer-only pages */}
          {isFarmer && (
            <Route
              path="/add"
              element={<AddProduct />}
            />
          )}

          {isFarmer && (
            <Route
              path="/calculator"
              element={<ProfitCalculator />}
            />
          )}

          {/* Buyer-only page */}
          {!isFarmer && !isAdmin && (
            <Route
              path="/bids"
              element={<MyBids />}
            />
          )}

          {/* Shared pages */}
          <Route
            path="/orders"
            element={<Orders />}
          />

          <Route
            path="/weather"
            element={<Weather />}
          />

          <Route
            path="/profile"
            element={<Profile />}
          />

          {/* Redirect unknown routes to home */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>
      </Shell>
    </Auth.Provider>
  );
}
