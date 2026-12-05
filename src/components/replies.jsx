import ContentTemplate from "./content_template";

export default function Replies({ replies }) {
  return replies.map((reply) => (
    <div key={reply.id} className="ml-8 pt-10">
      <ContentTemplate content={reply} />
    </div>
  ));
}
