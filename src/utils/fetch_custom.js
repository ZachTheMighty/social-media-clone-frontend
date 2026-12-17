export default async function fetchCustom(
  endpoint,
  protectedRoute = false,
  method = "get",
  body,
  contentType = "application/json",
) {
  return await fetch(
    `https://social-media-clone-backend-jp0x.onrender.com/${endpoint}`,
    {
      method,
      headers: {
        "Content-Type": contentType,
        authorization: protectedRoute
          ? `Bearer ${localStorage.getItem("token")}`
          : "",
      },
      body,
    },
  );
}
