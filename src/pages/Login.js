import { useState } from "react";
import axios from "axios";
import { FiMail, FiLock, FiUser } from "react-icons/fi";
import { TbPaw } from "react-icons/tb";
import { FcGoogle } from "react-icons/fc";
import LoginImage from "../assets/LoginImage.JPG";

const Login = ({ onLogin }) => {
  const [isSignup, setIsSignup] = useState(false);
  const [fullName, setFullName] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [rememberMe, setRememberMe] = useState(false);

  const switchForm = () => {
    setIsSignup(!isSignup);
    setFullName("");
    setPassword("");
    setMessage("");
    setRememberMe(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting) return;
    if ((isSignup && !fullName.trim()) || !email.trim() || !password.trim()) {
      setMessage("Please complete all fields.");
      return;
    }

    setIsSubmitting(true);
    setMessage("");
    try {
      const credentials = { email: email.trim(), password };
      if (isSignup) {
        const response = await axios.post("http://localhost:5001/signup",
          { full_name: fullName.trim(), ...credentials },
          { withCredentials: true }
        );
        switchForm();
        setMessage(response.data.message + " Please log in.");
      } else {
        const response = await axios.post("http://localhost:5001/login",
          credentials, { withCredentials: true }
        );
        onLogin(response.data.user);
      }
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not reach the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="login-page">
      <TbPaw className="login-decoration login-decoration-blue" aria-hidden="true" />
      <TbPaw className="login-decoration login-decoration-orange" aria-hidden="true" />

      <div className="login-panel">
        <section
          className="login-image-section"
          style={{ backgroundImage: `linear-gradient(rgba(55, 119, 189, 0.87), rgba(40, 104, 171, 0.87)), url(${LoginImage})` }}
        >
          <div className="login-image-content">
            <TbPaw className="login-hero-paw" aria-hidden="true" />
            <h2>Find Your<br />Perfect Companion</h2>
            <p>Join thousands of pet lovers helping animals<br className="login-desktop-break" /> find their forever homes</p>
            <div className="login-paw-row" aria-hidden="true">
              <TbPaw /><TbPaw /><TbPaw />
            </div>
          </div>
        </section>

        <section className="login-form-section" aria-labelledby="login-heading">
          <div className="login-brand">PetAdopt <TbPaw aria-hidden="true" /></div>
          <h1 id="login-heading">{isSignup ? "Create Account" : "Welcome Back"}</h1>
          <p className="login-intro">{isSignup ? "Sign up" : "Login"} to continue helping pets find homes</p>
          <TbPaw className="login-form-paw" aria-hidden="true" />

          <form className="login-form" onSubmit={handleSubmit}>
            {isSignup && (
              <>
                <label htmlFor="signup-name">Full Name</label>
                <div className="login-input-wrap">
                  <FiUser aria-hidden="true" />
                  <input
                    id="signup-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Enter your full name"
                    required
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                  />
                </div>
              </>
            )}

            <label htmlFor="login-email">Email Address</label>
            <div className="login-input-wrap">
              <FiMail aria-hidden="true" />
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>

            <label htmlFor="login-password">Password</label>
            <div className="login-input-wrap">
              <FiLock aria-hidden="true" />
              <input
                id="login-password"
                type="password"
                autoComplete={isSignup ? "new-password" : "current-password"}
                placeholder="Enter your password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>

            {!isSignup && (
              <div className="login-options">
                <label className="login-remember">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                  />
                  Remember me
                </label>
                <button type="button" className="login-text-button" onClick={() => alert("Forgot Password is coming soon.")}>
                  Forgot Password?
                </button>
              </div>
            )}

            <button type="submit" className="login-submit" disabled={isSubmitting}>
              {isSignup ? "Sign Up" : "Login"}
            </button>
            <p className="login-message" role="status">{message}</p>

            <div className="login-divider"><span>or</span></div>

            <button type="button" className="login-google" onClick={() => alert("Google login is coming soon.")}>
              <FcGoogle aria-hidden="true" /> Continue with Google
            </button>

            <p className="login-signup">
              {isSignup ? "Already have an account?" : "Don't have an account?"}{" "}
              <button type="button" className="login-text-button" onClick={switchForm} disabled={isSubmitting}>
                {isSignup ? "Login" : "Sign Up"}
              </button>
            </p>
          </form>
        </section>
      </div>
    </main>
  );
};

export default Login;
