import Markdown from "react-markdown";
// Never load remote content or make generated links look like verified sources.
export function ResearchCopy({ children }: { children: string }) {
  return (
    <div className="space-y-3 text-sm leading-6 [overflow-wrap:anywhere] [&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-semibold [&_ol]:list-decimal [&_ul]:list-disc [&_ol]:pl-5 [&_ul]:pl-5 [&_pre]:whitespace-pre-wrap">
      <Markdown skipHtml disallowedElements={["img", "a"]} unwrapDisallowed>
        {children}
      </Markdown>
    </div>
  );
}
