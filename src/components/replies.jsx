import ContentTemplate from "./content_template";

export default function Replies({ replies }) {
  return replies
    .toSorted(
      (replyA, replyB) =>
        new Date(replyB.createdAt) - new Date(replyA.createdAt),
    )
    .map((reply) => (
      <div key={reply.id} className="pl-8 pt-10 bg-white">
        <ContentTemplate content={reply} />
      </div>
    ));
}
