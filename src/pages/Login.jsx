import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Register.css";

const Login = ({ setIsAuth }) => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const users = JSON.parse(localStorage.getItem("users")) || [];

    console.log("USERS:", users);
    console.log("FORM:", form);

    const foundUser = users.find(
      (u) =>
        u.email === form.email.trim() &&
        u.password === form.password.trim()
    );

    if (!foundUser) {
      alert("მონაცემები არასწორია");
      return;
    }

    localStorage.setItem("currentUser", JSON.stringify(foundUser));
    localStorage.setItem("isAuth", "true");

    setIsAuth(true);
    navigate("/");
  };

  return (
    <div className="register-container">
      <form className="register-card" onSubmit={handleSubmit}>
        <h2>Login</h2>

        <input
          type="email"
          name="email"
          placeholder="Email"
          required
          onChange={handleChange}
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          required
          onChange={handleChange}
        />

        <button type="submit">Login</button>
        
        <p style={{ marginTop: "15px", textAlign: "center", fontSize: "14px" }}>
          Don't have an account? <Link to="/register" style={{ color: "#007bff", textDecoration: "underline" }}>Register here</Link>
        </p>
      </form>
    </div>
  );
};

export default Login;
