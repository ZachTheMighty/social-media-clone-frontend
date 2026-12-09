import { useState } from "react";
import { useAuth } from "../contexts/auth_context.jsx";
import fetchCustom from "../utils/fetch_custom.js";
import Editor from "./editor.jsx";

export default function CommentForm({
  commentId,
  postId,
  isReplying,
  setIsReplying = () => {},
  username,
}) {
  const { loggedInUser, setUser } = useAuth();
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const response = await fetchCustom(
      `${isReplying ? `comments/${commentId}/replies` : "comments"}`,
      true,
      "post",
      JSON.stringify({ content: comment, postId }),
    );

    const data = await response.json();
    if (!response.ok) return setErrors(data.errors);
    setErrors(null);
    setUser({
      ...loggedInUser,
      allPosts: loggedInUser.allPosts.map((p) => (p.id === data.id ? data : p)),
    });
    setComment("");
    setIsReplying(false);
  };

  return (
    <form className="my-8" onSubmit={(event) => handleSubmit(event)}>
      <Editor
        formData={comment}
        setFormData={setComment}
        placeholder={`${isReplying ? `Reply to ${username}...` : "Type comment..."} `}
        height={200}
      />
      {Array.isArray(errors) && (
        <ul className="list-disc mt-3">
          {errors.map((error, index) => {
            return (
              <li key={index} className="text-red-500 font-bold text-xs">
                {error.msg}
              </li>
            );
          })}
        </ul>
      )}
      <div className="flex justify-end gap-2 font-bold mt-2 text-sm">
        {isReplying && (
          <div
            onClick={(event) => {
              event.stopPropagation();
              setIsReplying(false);
            }}
            className="bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 active:bg-gray-100 dark:active:bg-white/10 cursor-pointer px-4 py-2 rounded-full"
          >
            Cancel
          </div>
        )}
        <button
          onClick={(event) => event.stopPropagation()}
          className="bg-black dark:bg-white hover:bg-black/80 dark:hover:bg-white/90 active:bg-black dark:active:bg-white text-white dark:text-black cursor-pointer px-4 py-2 rounded-full"
        >
          {isReplying ? "Reply" : "Comment"}
        </button>
      </div>
    </form>
  );
}
