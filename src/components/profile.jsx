import { useParams } from "react-router";
import { useUsers } from "../contexts/users_context";
import { useAuth } from "../contexts/auth_context";
import fetchCustom from "../utils/fetch_custom";
import { Link } from "react-router";
import NotFound from "./not_found";
import FollowDialogBox from "./follow_dialog_box";
import { useRef, useState } from "react";
import ContentTemplate from "./content_template";
import ProfileComment from "./profile_comment";

export default function Profile() {
  const { username } = useParams();
  const { users, isLoading } = useUsers();
  const { loggedInUser, setUser } = useAuth();
  const dialogRef = useRef(null);
  const [content, setContent] = useState("");
  const [tabIndex, setTabIndex] = useState(0);

  if (isLoading) return;

  const request = loggedInUser.sentRequests.find(
    (request) => request.receiver?.username === username,
  );

  const user =
    loggedInUser.username === username
      ? loggedInUser
      : users.find((user) => user.username === username);

  if (!user) return <NotFound />;

  const userPosts = user.allPosts.filter(
    (p) => p.author.username === user.username,
  );
  const userComments = user.allPosts
    .map((p) => p.comments)
    .flat()
    .filter((c) => c.author.username === user.username);

  const userSaved = [
    ...user.allPosts.filter((p) =>
      p.savedBy.find((s) => s.user.username === user.username),
    ),
    ...userComments.filter((c) =>
      c.savedBy.find((s) => s.user.username === user.username),
    ),
  ];

  const tabs = [
    {
      name: "overview",
      content: [...userPosts, ...userComments],
    },
    {
      name: "posts",
      content: userPosts,
    },
    {
      name: "comments",
      content: userComments,
    },
    {
      name: "saved",
      content: userSaved,
    },
    {
      name: "upvoted",
      content: [
        ...user.allPosts.filter(
          (p) =>
            p.votes.find((v) => v.user.username === user.username)?.state ===
            "UP",
        ),
      ],
    },
    {
      name: "downvoted",
      content: [
        ...user.allPosts.filter(
          (p) =>
            p.votes.find((v) => v.user.username === user.username)?.state ===
            "DOWN",
        ),
      ],
    },
  ];

  const tabContent = tabs[tabIndex].content;

  const openDialog = (content) => {
    dialogRef.current.showModal();
    setContent(content);
  };

  const sendFollowRequest = () => {
    fetchCustom(`requests/${username}`, true, "post")
      .then((response) => response.json())
      .then((request) => {
        const array = loggedInUser.sentRequests.find(
          (req) => req.id === request.id,
        )
          ? loggedInUser.sentRequests.map((req) =>
              req.id === request.id ? request : req,
            )
          : [...loggedInUser.sentRequests, request];
        setUser({
          ...loggedInUser,
          sentRequests: array,
        });
      });
  };

  const cancelFollowRequest = () => {
    fetchCustom(`requests/${request.id}`, true, "delete")
      .then((response) => response.json())
      .then((request) => {
        const array = loggedInUser.sentRequests.filter(
          (req) => req.id !== request.id,
        );
        setUser({
          ...loggedInUser,
          sentRequests: array,
        });
      });
  };

  const unFollow = () => {
    fetchCustom(`users/${username}`, true, "put")
      .then((response) => response.json())
      .then((updatedUser) => setUser(updatedUser));
  };

  return (
    <div className="pt-8 max-w-xl mx-auto px-4 sm:px-0">
      <div className="flex items-center gap-6">
        <img
          src={user.picture}
          className="w-20 h-20 sm:w-30 sm:h-30 object-cover rounded-full"
        />
        <div>
          <div className="font-bold text-2xl">{user.username}</div>
          <div className="text-sm">{user.firstName + " " + user.lastName}</div>
          <div className="flex gap-5 mt-2 text-sm">
            <Numbers name="posts" numbers={user.posts} />
            <Numbers
              name="followers"
              numbers={user.followers}
              onClick={() => openDialog("followers")}
            />
            <Numbers
              name="following"
              numbers={user.following}
              onClick={() => openDialog("following")}
            />

            <FollowDialogBox content={content} dialogRef={dialogRef} />
          </div>
        </div>
      </div>
      {user === loggedInUser ? (
        <Link
          to="/account/edit"
          className="bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 w-full py-3 font-bold text-sm mt-8 rounded-xl active:scale-x-98 transition-transform inline-block text-center"
        >
          Edit profile
        </Link>
      ) : request?.status === "PENDING" ? (
        <button
          onClick={cancelFollowRequest}
          className="bg-gray-100 dark:bg-white/10 w-full py-3 font-bold text-sm mt-8 rounded-xl hover:bg-gray-200 hover:dark:bg-white/20 active:scale-x-98 transition-transform"
        >
          Cancel request
        </button>
      ) : loggedInUser.following.find((u) => u.username === username) ? (
        <button
          onClick={unFollow}
          className="bg-gray-100 dark:bg-white/10 w-full py-3 font-bold text-sm mt-8 rounded-xl hover:bg-gray-200 hover:dark:bg-white/20 active:scale-x-98 transition-transform"
        >
          Unfollow
        </button>
      ) : (
        <button
          onClick={sendFollowRequest}
          className="bg-[#4a5df9] text-white w-full py-3 hover:bg-[#4150f7] active:scale-x-98 rounded-xl mt-8 font-bold text-sm transition-transform"
        >
          Follow
        </button>
      )}

      <div className="flex my-8 justify-between overflow-x-scroll">
        {Object.values(tabs).map((t, index) => {
          if (index > 2 && user.username !== loggedInUser.username) return;
          return (
            <div
              key={t.name}
              onClick={() => setTabIndex(index)}
              className={`font-bold px-4 py-3 rounded-full ${tabIndex === index && "bg-gray-300 dark:bg-white/20"} hover:cursor-pointer text-xs sm:text-sm`}
            >
              {t.name[0].toUpperCase() + t.name.slice(1)}
            </div>
          );
        })}
      </div>
      <div className="flex flex-col gap-4 mb-20">
        {tabContent
          .toSorted((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .map((c, index) => {
            return c.title ? (
              <ContentTemplate key={index} content={c} />
            ) : (
              <ProfileComment key={index} comment={c} user={user} />
            );
          })}
      </div>
    </div>
  );
}

function Numbers({ name, numbers, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`flex gap-1 ${name !== "posts" && "cursor-pointer"}`}
    >
      <div className="font-bold">{numbers.length}</div>
      <div>{name}</div>
    </div>
  );
}
