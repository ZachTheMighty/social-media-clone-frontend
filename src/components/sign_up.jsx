import Input from "./input.jsx";
import { useEffect, useState } from "react";
import Link from "./link.jsx";
import defaultProfile from "../assets/default_profile.jpg";
import Select from "./select.jsx";
import BirthDate from "./birth_date.jsx";
import LoadingSpinner from "./loading_spinner.jsx";

export default function SignUp() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    birthDate: { month: "", day: "", year: "" },
    gender: "",
    photo: { path: defaultProfile, file: "" },
    email: "",
    password: "",
    confirmPassword: "",
    username: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState(1);

  useEffect(() => {
    fetch(defaultProfile)
      .then((response) => response.blob())
      .then((file) =>
        setFormData({ ...formData, photo: { ...formData.photo, file } }),
      );
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;

    setErrors(1);
    setLoading(true);

    const dataToSend = new FormData();

    dataToSend.append("firstName", formData.firstName);
    dataToSend.append("lastName", formData.lastName);
    dataToSend.append("month", formData.birthDate.month);
    dataToSend.append("day", formData.birthDate.day);
    dataToSend.append("year", formData.birthDate.year);
    dataToSend.append("gender", formData.gender);
    dataToSend.append("email", formData.email);
    dataToSend.append("password", formData.password);
    dataToSend.append("confirmPassword", formData.confirmPassword);
    dataToSend.append("username", formData.username);

    dataToSend.append("file", formData.photo.file);

    const response = await fetch(
      "https://social-media-clone-backend-jp0x.onrender.com/users",
      {
        method: "post",
        body: dataToSend,
      },
    );

    const data = await response.json();
    setLoading(false);
    if (!response.ok) return setErrors(data.errors);
    setErrors(null);
  };

  return (
    <div className="min-h-screen flex justify-center items-center py-8">
      <div className="w-full sm:w-150 [#fff] px-4 sm:px-16 py-8 rounded-md">
        <div className="text-purple-900 dark:text-white font-bold text-3xl text-center my-8">
          Sign Up
        </div>
        <form
          onSubmit={(event) => handleSubmit(event)}
          encType="multipart/form-data"
        >
          {Object.entries(formData)
            .filter((pair) => pair[0] !== "photo")
            .map((input, index) => {
              if (input[0] === "birthDate")
                return (
                  <BirthDate
                    key={index}
                    formData={formData}
                    setFormData={setFormData}
                    errors={errors}
                  />
                );
              if (input[0] === "gender")
                return (
                  <div key={index}>
                    <div className="flex">
                      <div>Gender</div>
                      {formData.gender === "" && (
                        <div className="text-red-500">*</div>
                      )}
                    </div>
                    <Select
                      key={index}
                      options={["male", "female"]}
                      initValue="gender"
                      formData={formData}
                      setFormData={setFormData}
                      errors={errors}
                    />
                  </div>
                );
              return (
                <Input
                  key={index}
                  text={input[0]}
                  type={input[0].includes("word") ? "password" : "text"}
                  formData={formData}
                  setFormData={setFormData}
                  errors={errors}
                />
              );
            })}
          <div className="mt-8">
            <label htmlFor="file">
              <div className="mt-4 flex justify-center">
                <img
                  src={formData.photo.path}
                  className="w-25 h-25 sm:w-50 sm:h-50 object-cover rounded-full"
                />
              </div>
            </label>

            <input
              type="file"
              id="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                setFormData({
                  ...formData,
                  photo: {
                    path: URL.createObjectURL(event.target.files[0]),
                    file: event.target.files[0],
                  },
                });
              }}
            />
          </div>
          <button className="flex justify-center items-center h-14 bg-purple-900 text-white w-full py-3 rounded-md font-bold text-lg hover:bg-purple-700 active:bg-purple-900 mb-4 mt-8">
            {loading ? <LoadingSpinner /> : "Sign Up"}
          </button>
          {typeof errors === "string" ? (
            <div className="text-sm">
              {errors} Would you like to <Link to="/login">Sign in </Link>
              instead?
            </div>
          ) : !errors ? (
            <div>
              Successfully created account. <Link to="/login">Sign in</Link>
            </div>
          ) : (
            <div className="text-center">
              Already have an account? <Link to="/login">Sign in</Link>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
