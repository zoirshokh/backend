import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../../pages/login/login.css";
import { MdEmail } from "react-icons/md";
import { IoIosLock } from "react-icons/io";
import { AiOutlineEyeInvisible, AiOutlineEye } from "react-icons/ai";
import Header from "../../Components/Header/header";
import Footer from "../../Components/Footer/footer";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (errors[name] || errors.submit) {
      setErrors((prev) => ({ ...prev, [name]: "", submit: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.email.trim()) {
      newErrors.email = "Email kiritilishi shart";
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = "Email noto'g'ri formatda";
    }

    if (!formData.password) {
      newErrors.password = "Parol kiritilishi shart";
    } else if (formData.password.length < 6) {
      newErrors.password = "Parol kamida 6 ta belgi bo'lishi kerak";
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      const response = await fetch("http://localhost:5000/register/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        // --- ASOSIY MANTIQ SHU YERDA ---
        if (response.status === 404) {
          // Agar email topilmasa
          setErrors({ email: "Siz hali ro'yxatdan o'tmagansiz. Iltimos, ro'yxatdan o'ting!" });
        } else if (response.status === 401) {
          // Agar email boru, lekin parol xato bo'lsa
          setErrors({ password: "Sizning akkountingiz bor, lekin parol noto'g'ri!" });
        } else {
          setErrors({ submit: data.message || "Xatolik yuz berdi" });
        }
        return;
      }

      // Muvaffaqiyatli kirilganda
      localStorage.setItem("userId", data.user.id);
      localStorage.setItem("user", JSON.stringify(data.user));

      if (formData.rememberMe) {
        localStorage.setItem("rememberedEmail", formData.email);
      } else {
        localStorage.removeItem("rememberedEmail");
      }

      alert("Sizning akkountingiz tasdiqlandi. Xush kelibsiz!");
      navigate("/dashboard");
    } catch (err) {
      setErrors({ submit: "Server bilan ulanishda xato yuz berdi" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const rememberedEmail = localStorage.getItem("rememberedEmail");
    if (rememberedEmail) {
      setFormData((prev) => ({
        ...prev,
        email: rememberedEmail,
        rememberMe: true,
      }));
    }
  }, []);

  return (
    <div>
      <Header />
      <div className="login-wrapper">
        <div className="login-card">
          <h1 className="title">Login</h1>

          {errors.submit && (
            <p className="error-text" style={{ color: "red", textAlign: "center", marginBottom: "10px" }}>
              {errors.submit}
            </p>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email</label>
              <div className={`input-box ${errors.email ? "error" : ""}`}>
                <MdEmail className="icon" />
                <input
                  type="email"
                  name="email"
                  placeholder="example@mail.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
              {errors.email && <span className="error-text" style={{color: 'red', fontSize: '12px'}}>{errors.email}</span>}
              {/* Agar ro'yxatdan o'tmagan bo'lsa, Registerga havola chiqarish */}
              {errors.email?.includes("ro'yxatdan o'tmagansiz") && (
                <div style={{marginTop: '5px'}}>
                   <span onClick={() => navigate("/signup")} style={{color: 'blue', cursor: 'pointer', fontSize: '12px', textDecoration: 'underline'}}>
                     Hozir ro'yxatdan o'tish
                   </span>
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className={`input-box ${errors.password ? "error" : ""}`}>
                <IoIosLock className="icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={handleChange}
                />
                <span className="eye" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <AiOutlineEye /> : <AiOutlineEyeInvisible />}
                </span>
              </div>
              {errors.password && (
                <span className="error-text" style={{color: 'red', fontSize: '12px'}}>{errors.password}</span>
              )}
            </div>

            <div className="options">
              <label className="remember">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                />
                Remember me
              </label>
              <span className="forgot" onClick={() => navigate("/forget")}>
                Forgot password?
              </span>
            </div>

            <button className="butot" type="submit" disabled={isLoading}>
              {isLoading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="footer">
            Have no account?{" "}
            <span onClick={() => navigate("/signup")} style={{cursor: "pointer", color: "blue"}}>Register</span>
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default Login;