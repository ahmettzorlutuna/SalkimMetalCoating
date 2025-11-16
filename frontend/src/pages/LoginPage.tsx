import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeSlash, MoonStars, Sun } from "react-bootstrap-icons";
import logo from "../assets/logo.png";
import { useTheme } from "../context/ThemeContext";
import "./css/LoginPage.css"; // LoginPage CSS

export default function LoginPage() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Basit ama güvenli kontrol
        if (username.trim() === "admin" && password === "1234") {
            localStorage.setItem("isLoggedIn", "true");
            setError(""); // Hata varsa temizle

            // Next tick ile güvenli yönlendirme
            setTimeout(() => {
                navigate("/dashboard", { replace: true });
            }, 50);
        } else {
            setError("Kullanıcı adı veya şifre hatalı!");
        }
    };

    return (
        <div className="d-flex vh-100 align-items-center justify-content-center" style={{ backgroundColor: `var(--bg)` }}>
            <div className="login-card">
                <img
                    src={logo}
                    alt="Logo"
                    style={{
                        width: "100%",
                        objectFit: "contain",
                        marginBottom: "1rem",
                        filter: theme === "light" ? "invert(1)" : "invert(0)"
                    }}
                />
                <h4 className="text-center mb-3">Giriş Yap</h4>

                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label>Kullanıcı Adı</label>
                        <input
                            className="form-control"
                            value={username}
                            onChange={e => setUsername(e.target.value)}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label>Şifre</label>
                        <div className="input-group">
                            <input
                                type={showPassword ? "text" : "password"}
                                className="form-control"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required
                            />
                            <span
                                className="input-group-text"
                                style={{ cursor: "pointer" }}
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <EyeSlash /> : <Eye />}
                            </span>
                        </div>
                    </div>

                    {error && <div className="alert alert-danger py-2">{error}</div>}

                    <button className="btn btn-primary w-100 mt-2" type="submit">Giriş Yap</button>
                </form>

                <div className="text-center mt-3">
                    <small>Demo: admin / 1234</small>
                </div>

                <div className="text-center mt-3">
                    <center>
                        <button className="theme-btn" onClick={toggleTheme}>
                            {theme === "dark" ? <Sun /> : <MoonStars />}
                        </button>
                    </center>
                </div>
            </div>
        </div >
    );
}
