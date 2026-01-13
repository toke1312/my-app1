import { useNavigate, Link } from "react-router-dom";

const Navbar = ({ isAuth, setIsAuth }) => {
  const navigate = useNavigate();

  const signOut = () => {
    localStorage.removeItem("currentUser");
    localStorage.setItem("isAuth", "false");
    setIsAuth(false);
    navigate("/");
  };

  const handleWatchListClick = (e) => {
    if (!isAuth) {
      e.preventDefault();
      alert("You need to log in first");
      navigate("/login");
    }
  };

  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const firstLetter = currentUser ? currentUser.username[0].toUpperCase() : "";

  return (
    <nav className="Nav">
      
      <div className="nav-left">
        <Link to="/">
          <button className="RegButton">Home</button>
        </Link>
        <Link to={isAuth ? "/watchlist" : "/login"} onClick={handleWatchListClick}>
          <button className="RegButton">Watch List</button>
        </Link>
        {!isAuth ? (
          <>
            <a href="/register">
              <button className="RegButton">Register</button>
            </a>
            <a href="/login">
              <button className="LoginButton">Login</button>
            </a>
        </>
        ) : (
          <>
            <button className="RegButton" onClick={signOut}>
              Sign Out
            </button>
          </>
        )}
      </div>

      
      {isAuth && (
        <div className="nav-right">
          <div className="user-logo">{firstLetter}</div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
