import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Register.css";

const Register = ({ setIsAuth }) => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const users = JSON.parse(localStorage.getItem("users")) || [];

    const userExists = users.some(
      (u) => u.email === form.email || u.username === form.username
    );

    if (userExists) {
      alert("ეს user უკვე არსებობს, გთხოვ Login გამოიყენე");
      navigate("/login");
      return;
    }
    

    users.push(form);

    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("currentUser", JSON.stringify(form));
    localStorage.setItem("isAuth", "true");

    setIsAuth(true);
    navigate("/");
  };

  return (
    <div className="register-container">
      <form className="register-card" onSubmit={handleSubmit}>
        <h2>Register</h2>

        <input name="username" placeholder="Username" required onChange={handleChange} />
        <input type="email" name="email" placeholder="Email" required onChange={handleChange} />
        <input type="password" name="password" placeholder="Password" required onChange={handleChange} />

        <button type="submit">Register</button>
        
        <p style={{ marginTop: "15px", textAlign: "center", fontSize: "14px" }}>
          Already have an account? <Link to="/login" style={{ color: "#007bff", textDecoration: "underline" }}>Log in here</Link>
        </p>
      </form>
    </div>
  );
};

export default Register;
