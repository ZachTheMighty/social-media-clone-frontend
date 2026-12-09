import { Link, useSearchParams } from "react-router";
import parse from "html-react-parser";
import { format } from "timeago.js";
import { useAuth } from "../contexts/auth_context";
import { useEffect, useRef, useState } from "react";
import EditContent from "./edit_content.jsx";
import { useNavigate } from "react-router";
import CommentForm from "./comment_form.jsx";
import Replies from "./replies.jsx";
import CommentVote from "./comment_vote.jsx";
import CommentDelete from "./comment_delete.jsx";

export default function ContentTemplate({ content, full = false }) {
  const [isEditable, setIsEditable] = useState(false);
  const [isReplying, setIsReplying] = useState(false);
  const commentRef = useRef(null);
  const [commentHeight, setCommentHeight] = useState(null);
  const { loggedInUser } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const contentName = content.title ? "post" : "comment";

  useEffect(() => {
    if (content.title) return;
    const commentDiv = commentRef.current;
    if (!commentDiv) return;
    setCommentHeight(commentDiv.lastChild.offsetHeight);
  }, [commentRef, loggedInUser.allPosts]);

  useEffect(() => {
    if (+searchParams.get("comment") === content.id)
      commentRef.current.scrollIntoView();
  }, []);

  return (
    <div
      onClick={() => {
        !full && content.title && navigate(`/${contentName}s/${content.id}`);
      }}
      className={`${content.title && `sm:max-w-183 ${!full && "hover:bg-[#F6F8F9] dark:hover:bg-[#181C1F] cursor-pointer`"} rounded-2xl px-4 py-2 my-1 `} relative ${content.id === +searchParams.get("comment") && "bg-yellow-100/50"}`}
      ref={commentRef}
    >
      <div className="flex items-center justify-between text-xs gap-1">
        <div className="flex items-center gap-1">
          {!content.title && (
            <>
              {content.replies.length !== 0 && (
                <div
                  style={{
                    height: `calc(100% - ${commentHeight}px + 40px)`,
                  }}
                  className="absolute border-l border-l-black/10 dark:border-l-white/20 top-0 -left-5 rounded-full border-t border-t-white"
                ></div>
              )}
              {content.commentId && (
                <div className="absolute rounded-full border-b border-b-black/30 dark:border-b-white/20 -top-5 p-4 -left-13 w-10 "></div>
              )}
            </>
          )}

          <Link
            onClick={(event) => event.stopPropagation()}
            to={`/profile/${content.author.username}`}
            className="font-bold text-[#333D42] dark:text-[#B7CAD4] hover:text-[#0A499B] dark:hover:text-[#90A9FD] flex items-center gap-1"
          >
            <img
              src={content.author.picture}
              className={`w-6 h-6 rounded-full object-cover ${!content.title && "absolute"} -left-8 z-8`}
            />

            <div>{content.author.username}</div>
          </Link>
          <div>•</div>
          <div className="text-[#5C6C74] dark:text-[#8BA2AD] text-[8px] sm:text-xs">
            {format(content.createdAt)}
          </div>
          {content.createdAt !== content.updatedAt && (
            <>
              <div>•</div>
              <div className="text-[#5C6C74] dark:text-[#8BA2AD] text-[8px] sm:text-xs">
                Edited {format(content.updatedAt)}
              </div>
            </>
          )}
        </div>
        {content.author.username === loggedInUser.username && (
          <CommentDelete
            content={content}
            isEditable={isEditable}
            setIsEditable={setIsEditable}
          />
        )}
      </div>
      {content.title && (
        <div className={`my-2 font-bold text-lg ${!full && "line-clamp-2"}`}>
          {content.title}
        </div>
      )}
      {isEditable ? (
        <EditContent
          content={content}
          contentName={contentName}
          setIsEditable={setIsEditable}
        />
      ) : (
        <>
          <div
            className={`text-sm ${!full && content.title && "line-clamp-3 sm:line-clamp-6"}`}
          >
            <div className="my-4">{parse(content.content)}</div>
          </div>
          <CommentVote
            content={content}
            setIsReplying={() => setIsReplying(true)}
          />
        </>
      )}
      {isReplying && (
        <CommentForm
          commentId={content.id}
          postId={content.postId}
          isReplying={isReplying}
          setIsReplying={setIsReplying}
          username={content.author.username}
        />
      )}
      {content.replies && <Replies replies={content.replies} />}
    </div>
  );
}
