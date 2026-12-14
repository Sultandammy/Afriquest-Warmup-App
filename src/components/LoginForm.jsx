import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function LoginForm() {
  const navigate = useNavigate();

  const [isLoginMode, setIsLoginMode] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setMessage("");
  };

  // Display feedback
  const showFeedback = (text, type = "error") => {
    setMessage(text);
    setMessageType(type);
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage("");

    const email = formData.email.trim().toLowerCase();

    let users = [];

    try {
      users = JSON.parse(localStorage.getItem("users") || "[]");

      if (!Array.isArray(users)) {
        users = [];
      }
    } catch {
      showFeedback("Unable to load account information. Please try again.");
      return;
    }

    // SIGN UP
    if (!isLoginMode) {
      if (!formData.name.trim()) {
        showFeedback("Please enter your full name.");
        return;
      }

      if (formData.password.length < 8) {
        showFeedback("Password must contain at least 8 characters.");
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        showFeedback("Your passwords do not match.");
        return;
      }

      const existingUser = users.find((user) => user.email === email);

      if (existingUser) {
        showFeedback("This email address is already registered.");
        return;
      }

      const newUser = {
        id: crypto.randomUUID(),
        name: formData.name.trim(),
        email,
        password: formData.password,
      };

      users.push(newUser);

      try {
        localStorage.setItem("users", JSON.stringify(users));
        localStorage.setItem("currentUser", JSON.stringify(newUser));
      } catch {
        showFeedback("Unable to save your account. Please try again.");
        return;
      }

      navigate("/todo");
      return;
    }

    // LOGIN
    const existingUser = users.find(
      (user) => user.email === email && user.password === formData.password,
    );

    if (!existingUser) {
      showFeedback("Invalid email or password.");
      return;
    }

    try {
      localStorage.setItem("currentUser", JSON.stringify(existingUser));
    } catch {
      showFeedback("Unable to start your session. Please try again.");
      return;
    }

    navigate("/todo");
  };

  // Switch between Login and Signup
  const switchMode = (mode) => {
    setIsLoginMode(mode);
    setMessage("");
    setShowPassword(false);
    setShowConfirmPassword(false);

    setFormData({
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    });
  };

  // Input styling
  const inputStyle =
    "w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 text-gray-800 outline-none transition focus:border-[#c9a34e] focus:ring-2 focus:ring-[#c9a34e]/20";

  return (
    <div className="w-full max-w-[430px] rounded-2xl bg-white p-8 shadow-2xl">
      {/* Header */}
      <div className="mb-7 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#0b1f33] text-2xl text-[#c9a34e]">
          ✓
        </div>

        <h2 className="text-3xl font-bold text-[#0b1f33]">
          {isLoginMode ? "Welcome Back!" : "Create Account"}
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          {isLoginMode
            ? "Login to continue to your dashboard"
            : "Create an account and manage your daily tasks"}
        </p>
      </div>

      {/* Login / Signup Tabs */}
      <div className="mb-7 flex rounded-xl bg-gray-100 p-1">
        <button
          type="button"
          onClick={() => switchMode(true)}
          className={`w-1/2 rounded-lg py-3 font-semibold transition ${
            isLoginMode
              ? "bg-[#0b1f33] text-white shadow"
              : "text-gray-600 hover:text-[#0b1f33]"
          }`}
        >
          Login
        </button>

        <button
          type="button"
          onClick={() => switchMode(false)}
          className={`w-1/2 rounded-lg py-3 font-semibold transition ${
            !isLoginMode
              ? "bg-[#0b1f33] text-white shadow"
              : "text-gray-600 hover:text-[#0b1f33]"
          }`}
        >
          Sign Up
        </button>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Full Name */}
        {!isLoginMode && (
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Full Name
            </label>

            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              required
              className={inputStyle}
            />
          </div>
        )}

        {/* Email */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Email Address
          </label>

          <input
            type="email"
            name="email"
            placeholder="Enter your email address"
            value={formData.email}
            onChange={handleChange}
            required
            className={inputStyle}
          />
        </div>

        {/* Password */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Password
          </label>

          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={isLoginMode ? undefined : 8}
              className={`${inputStyle} pr-16`}
            />

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-[#0b1f33]"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        {/* Confirm Password */}
        {!isLoginMode && (
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Confirm Password
            </label>

            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                className={`${inputStyle} pr-16`}
              />

              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-[#0b1f33]"
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>
        )}

        {/* Forgot Password */}
        {isLoginMode && (
          <div className="text-right">
            <button
              type="button"
              onClick={() =>
                showFeedback("Password recovery is not configured yet.")
              }
              className="text-sm font-medium text-[#b38b35] hover:underline"
            >
              Forgot password?
            </button>
          </div>
        )}

        {/* Error / Success Message */}
        {message && (
          <div
            role="alert"
            className={`rounded-lg p-3 text-center text-sm ${
              messageType === "success"
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-600"
            }`}
          >
            {message}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full rounded-xl bg-[#c9a34e] py-3 font-bold text-[#0b1f33] transition hover:bg-[#b38b35] active:scale-[0.98]"
        >
          {isLoginMode ? "Login to Account" : "Create Account"}
        </button>

        {/* Switch Mode */}
        <p className="pt-2 text-center text-sm text-gray-600">
          {isLoginMode ? "Don't have an account?" : "Already have an account?"}

          <button
            type="button"
            onClick={() => switchMode(!isLoginMode)}
            className="ml-2 font-bold text-[#b38b35] hover:underline"
          >
            {isLoginMode ? "Sign Up" : "Login"}
          </button>
        </p>
      </form>

      {/* Footer */}
      <p className="mt-7 text-center text-xs text-gray-400">
        Manage your day. Stay productive. Get things done.
      </p>
    </div>
  );
}

export default LoginForm;
