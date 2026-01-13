import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./components/Home.jsx";
import MoviePage from "./components/MoviePage.jsx";
import WatchList from "./components/WatchList.jsx";
import './index.css'
import './app.css'
import Register from "./pages/Register.jsx";
import Login from "./pages/Login.jsx";
import {useState} from 'react'
import Navbar from "./pages/NavBar.jsx";

const App = () => {
  const [isAuth, setIsAuth] = useState(
    localStorage.getItem("isAuth") === "true"
  );
  return (
    <Router>
      <Navbar isAuth={isAuth} setIsAuth={setIsAuth} />
      

      <Routes>
  <Route path="/" element={<Home isAuth={isAuth} />} />
  <Route path="/movie/:id" element={<MoviePage isAuth={isAuth} />} />
  <Route path="/watchlist" element={<WatchList isAuth={isAuth} />} />
  <Route path="/Register" element={<Register setIsAuth={setIsAuth} />} />
  <Route path="/login" element={<Login setIsAuth={setIsAuth} />} />
</Routes>

    </Router>
  );
};

export default App;
