import { Link, useNavigate } from "react-router";
import { format } from "timeago.js";
import parse from "html-react-parser";
import CommentVote from "./comment_vote.jsx";
import CommentDelete from "./comment_delete.jsx";
export default function ProfileComment({ comment }) {
  const navigate = useNavigate();
  return (
    <div
      onClick={() => {
        navigate(`/posts/${comment.post.id}?comment=${comment.id}`);
      }}
      className="sm:max-w-183 hover:bg-[#F6F8F9] dark:hover:bg-[#181C1F] cursor-pointer rounded-2xl px-4 py-2 my-1 relative text-xs flex flex-col gap-2"
    >
      <div className="flex justify-between">
        <Link
          onClick={(event) => event.stopPropagation()}
          to={`/posts/${comment.post.id}`}
          className="hover:text-blue-500 hover:underline hover:cursor-pointer w-fit line-clamp-1"
        >
          {comment.post.title}
        </Link>
        <CommentDelete content={comment} />
      </div>
      <div className="flex gap-1">
        <div className="font-bold">{comment.author.username}</div>
        <div className="text-[#5C6C74] dark:text-[#8BA2AD]">
          {comment.commentId ? (
            <span>
              replied to{" "}
              <span className="font-bold text-black dark:text-white">
                {
                  comment.post.comments.find((c) => c.id === comment.commentId)
                    .author.username
                }
              </span>
            </span>
          ) : (
            "commented"
          )}{" "}
          {format(comment.createdAt)}
        </div>
      </div>
      <div className="line-clamp-3 text-sm">{parse(comment.content)}</div>
      <CommentVote content={comment} />
    </div>
  );
}
