import { Trash, Pen } from "lucide-react";
import ConfirmDialogBox from "./confirm_dialog_box";
import { useRef } from "react";
import fetchCustom from "../utils/fetch_custom";
import { useAuth } from "../contexts/auth_context";

export default function CommentDelete({ content, isEditable, setIsEditable }) {
  const dialogRef = useRef(null);
  const { loggedInUser, setUser } = useAuth();
  const contentName = content.title ? "post" : "comment";

  const deleteContent = () => {
    fetchCustom(
      `${contentName}s/${content.id}`,
      true,
      "delete",
      JSON.stringify({ postId: content?.postId }),
    )
      .then((response) => response.json())
      .then((data) => {
        content.title
          ? setUser({
              ...loggedInUser,
              allPosts: loggedInUser.allPosts.filter((p) => p.id !== data.id),
            })
          : setUser({
              ...loggedInUser,
              allPosts: loggedInUser.allPosts.map((p) =>
                p.id === data.id ? data : p,
              ),
            });
      });
  };

  return (
    <div className="flex gap-2">
      {!isEditable && (
        <Pen
          onClick={(event) => {
            if (!setIsEditable) return;
            event.stopPropagation();
            setIsEditable((prevEditable) => !prevEditable);
          }}
          size={16}
          className="hover:text-[#6A5CFF] active:text-black cursor-pointer"
        />
      )}
      <Trash
        size={16}
        className="hover:text-red-500 active:text-black cursor-pointer"
        onClick={(event) => {
          event.stopPropagation();
          dialogRef.current.showModal();
        }}
      />
      <ConfirmDialogBox
        content={contentName}
        dialogRef={dialogRef}
        deleteFn={deleteContent}
      />
    </div>
  );
}
