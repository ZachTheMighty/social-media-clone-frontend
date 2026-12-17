import { useState } from "react";
import Input from "./input.jsx";
import { Link } from "react-router";
import { useAuth } from "../contexts/auth_context.jsx";
import fetchCustom from "../utils/fetch_custom.js";
import LoadingSpinner from "./loading_spinner.jsx";

export default function Login() {
  const [formData, setFormData] = useState({
    identifier: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState(null);

  const { setIsAuth } = useAuth();

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;
    setLoading(true);

    const response = await fetchCustom(
      "tokens",
      false,
      "post",
      JSON.stringify(formData),
    );

    const data = await response.json();
    if (!response.ok) {
      setLoading(false);
      return setErrors(data.errors);
    }
    localStorage.setItem("token", data.token);
    setIsAuth("");
  };

  const handleGuestSignIn = (event) => {
    event.preventDefault();

    fetchCustom("tokens/guest", false, "post")
      .then((response) => response.json())
      .then((data) => {
        localStorage.setItem("token", data.token);
        setIsAuth("");
      });
  };

  return (
    <div className="min-h-screen flex justify-center items-center">
      <div className="w-full sm:w-150 px-4 sm:px-16 py-8 rounded-md ">
        <div className="text-purple-900 dark:text-white font-bold text-3xl text-center my-8">
          Login
        </div>
        <form onSubmit={(event) => handleSubmit(event)}>
          {typeof errors === "string" && (
            <div className="bg-[#bd0808] text-white p-4 pr-8 mb-4 text-center">
              {errors}
            </div>
          )}
          {Object.entries(formData).map((input, index) => (
            <Input
              key={index}
              text={input[0]}
              type={input[0].includes("word") ? "password" : "text"}
              formData={formData}
              setFormData={setFormData}
              errors={errors}
            />
          ))}
          <button className="flex justify-center items-center h-14 bg-purple-900 text-white w-full py-3 rounded-md font-bold text-lg hover:bg-purple-700 active:bg-purple-900 mb-4">
            {loading ? <LoadingSpinner /> : "Login"}
          </button>
          <div className="text-sm text-center mt-2">
            Don't have an account?{" "}
            <Link
              to="/sign-up"
              className="text-teal-500 hover:text-teal-600 active:text-teal-500"
            >
              Sign up{" "}
            </Link>
            or{" "}
            <button
              onClick={(event) => handleGuestSignIn(event)}
              className="text-teal-500 hover:text-teal-600 active:text-teal-500"
            >
              Sign in
            </button>{" "}
            as a guest.
          </div>
        </form>
      </div>
    </div>
  );
}
