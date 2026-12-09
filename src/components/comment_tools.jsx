import { ThumbsUp, ThumbsDown, MessageCircle } from "lucide-react";
import { useAuth } from "../contexts/auth_context";
import fetchCustom from "../utils/fetch_custom";

export default function CommentTools({ content, setIsReplying }) {
  const { loggedInUser, setUser } = useAuth();
  const contentName = content.title ? "post" : "comment";
  const vote = content.votes.find(
    (vote) =>
      vote[`${contentName}Id`] === content.id &&
      vote.user.username === loggedInUser.username,
  );
  const upVoted = content.votes.filter((vote) => vote.state === "UP").length;
  const downVoted = content.votes.filter(
    (vote) => vote.state === "DOWN",
  ).length;

  const handleVote = (event, state) => {
    event.stopPropagation();
    fetchCustom(
      `${contentName}s/${content.id}/votes/${state}`,
      true,
      "post",
      JSON.stringify({ postId: content?.postId }),
    )
      .then((response) => response.json())
      .then((updatedContent) =>
        setUser({
          ...loggedInUser,
          allPosts: loggedInUser.allPosts.map((p) =>
            p.id === updatedContent.id ? updatedContent : p,
          ),
        }),
      );
  };
  return (
    <div className="pt-2 flex gap-2">
      <div
        className={`flex items-center rounded-full font-bold text-xs ${vote?.state === "UP" ? "bg-[#D93900] text-white" : vote?.state === "DOWN" ? "bg-[#6A5CFF] text-white" : "bg-[#E5EBEE] dark:bg-[#2A3236]"} cursor-pointer`}
      >
        <div
          onClick={(event) => handleVote(event, "UP")}
          className={`p-2 rounded-full ${vote?.state === "UP" ? "hover:bg-[#AE2C00]" : vote?.state === "DOWN" ? "hover:bg-[#523DFF]" : "hover:text-[#FF4500] hover:bg-[#DBE4E9] dark:hover:bg-[#333D42] "}`}
        >
          <ThumbsUp
            size={16}
            className={`${vote?.state === "UP" && "fill-white"}`}
          />
        </div>
        <div className="cursor-text">{upVoted - downVoted}</div>
        <div
          onClick={(event) => handleVote(event, "DOWN")}
          className={`p-2 rounded-full ${vote?.state === "DOWN" ? "hover:bg-[#523DFF]" : vote?.state === "UP" ? "hover:bg-[#AE2C00]" : "hover:text-[#6A5CFF] hover:bg-[#DBE4E9] dark:hover:bg-[#333D42] "}`}
        >
          <ThumbsDown
            size={16}
            className={`${vote?.state === "DOWN" && "fill-white"}`}
          />
        </div>
      </div>
      <div
        onClick={setIsReplying}
        className="bg-[#E5EBEE] hover:bg-[#DBE4E9] dark:bg-[#2A3236] dark:hover:bg-[#333D42] flex items-center rounded-full font-bold text-xs px-3 py-2 gap-1 cursor-pointer"
      >
        <MessageCircle size={16} />
        {content.title ? content.comments.length : "Reply"}
      </div>
    </div>
  );
}
