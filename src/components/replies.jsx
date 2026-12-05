import ContentTemplate from "./content_template";

export default function Replies({ replies }) {
  return replies
    .toSorted(
      (replyA, replyB) =>
        new Date(replyB.createdAt) - new Date(replyA.createdAt),
    )
    .map((reply) => (
      <div key={reply.id} className="ml-8 pt-10">
        <ContentTemplate content={reply} />
      </div>
    ));
}
