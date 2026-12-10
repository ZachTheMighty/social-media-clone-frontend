import { Trash, Pen, Bookmark } from "lucide-react";
import ConfirmDialogBox from "./confirm_dialog_box";
import { useRef } from "react";
import fetchCustom from "../utils/fetch_custom";
import { useAuth } from "../contexts/auth_context";

export default function CommentTools({ content, isEditable, setIsEditable }) {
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

  const handleSaveItem = (event) => {
    event.stopPropagation();
    fetchCustom(
      `${contentName}s/${content.id}/saved`,
      true,
      "post",
      JSON.stringify({ postId: content?.postId, content }),
    )
      .then((response) => response.json())
      .then((savedItem) =>
        setUser({
          ...loggedInUser,
          allPosts: loggedInUser.allPosts.map((p) =>
            p.id === savedItem.id ? savedItem : p,
          ),
        }),
      );
  };

  return (
    <div className="flex gap-2">
      {content.author.username === loggedInUser.username && (
        <>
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
        </>
      )}
      <Bookmark
        size={16}
        className={`cursor-pointer ${content.savedBy.find((u) => u.user.username === loggedInUser.username) && "fill-black"}`}
        onClick={(event) => handleSaveItem(event)}
      />
      <ConfirmDialogBox
        content={contentName}
        dialogRef={dialogRef}
        deleteFn={deleteContent}
      />
    </div>
  );
}
